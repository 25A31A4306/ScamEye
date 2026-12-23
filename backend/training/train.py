"""
ScamEYE v2.0 — Fine-tuning script for `google/muril-base-cased`.

Features:
- Reproducible random seeds (Python, NumPy, PyTorch)
- Stratified train/validation/test JSONL loading (from prepare_dataset.py)
- Dynamic max_length check from token length distribution (capped by --max-length)
- Class-weighted CrossEntropyLoss for imbalanced scam/safe data
- AdamW optimizer + linear warmup & decay scheduler
- Validation after each epoch (Macro F1) with early stopping & best checkpoint saving
- Saves tokenizer, model weights (safetensors), and scameye_meta.json
- Automatically evaluates the best checkpoint on the untouched test set

Requires: backend/requirements-ml.txt (Python 3.11/3.12 + CUDA GPU recommended)
"""

from __future__ import annotations

import argparse
import json
import math
import random
import sys
from collections import Counter
from pathlib import Path
from typing import Any

BACKEND_ROOT = Path(__file__).resolve().parents[1]
LABEL2ID = {"SAFE": 0, "SCAM": 1}
ID2LABEL = {0: "SAFE", 1: "SCAM"}


def load_jsonl(path: Path) -> list[dict[str, Any]]:
    if not path.exists():
        raise FileNotFoundError(
            f"Dataset split not found: {path}. Run prepare_dataset.py with real datasets first."
        )
    rows: list[dict[str, Any]] = []
    with path.open("r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line:
                rows.append(json.loads(line))
    return rows


def set_seed(seed: int, torch_mod: Any, np_mod: Any) -> None:
    random.seed(seed)
    np_mod.random.seed(seed)
    torch_mod.manual_seed(seed)
    if torch_mod.cuda.is_available():
        torch_mod.cuda.manual_seed_all(seed)


def main() -> int:
    parser = argparse.ArgumentParser(description="Fine-tune google/muril-base-cased for ScamEYE.")
    parser.add_argument("--model-name", default="google/muril-base-cased")
    parser.add_argument("--train-file", default=str(BACKEND_ROOT / "data" / "train" / "train.jsonl"))
    parser.add_argument("--val-file", default=str(BACKEND_ROOT / "data" / "validation" / "validation.jsonl"))
    parser.add_argument("--test-file", default=str(BACKEND_ROOT / "data" / "test" / "test.jsonl"))
    parser.add_argument("--output-dir", default=str(BACKEND_ROOT / "models" / "scameye-muril"))
    parser.add_argument("--model-version", default="scameye-muril-v2.0")
    parser.add_argument("--epochs", type=int, default=4)
    parser.add_argument("--batch-size", type=int, default=16)
    parser.add_argument("--lr", type=float, default=2e-5)
    parser.add_argument("--weight-decay", type=float, default=0.01)
    parser.add_argument("--warmup-ratio", type=float, default=0.1)
    parser.add_argument("--max-length", type=int, default=192)
    parser.add_argument("--patience", type=int, default=2)
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--fp16", action="store_true", help="Enable mixed-precision fp16 on CUDA GPU (recommended on Colab T4).")
    args = parser.parse_args()

    try:
        import numpy as np
        import torch
        from sklearn.metrics import f1_score
        from torch.utils.data import DataLoader, Dataset
        from transformers import (
            AutoModelForSequenceClassification,
            AutoTokenizer,
            get_linear_schedule_with_warmup,
        )
    except ImportError as exc:
        print(
            f"ERROR: Missing ML dependency ({exc}). "
            "Install backend/requirements-ml.txt on Python 3.11/3.12 or run ScamEYE_MuRIL_Colab.ipynb.",
            file=sys.stderr,
        )
        return 1

    set_seed(args.seed, torch, np)
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"Using device: {device}")

    train_rows = load_jsonl(Path(args.train_file))
    val_rows = load_jsonl(Path(args.val_file))
    if len(train_rows) < 20 or len(val_rows) < 10:
        print(
            f"ERROR: Insufficient dataset size (train={len(train_rows)}, val={len(val_rows)}). "
            "Download and prepare real-world datasets before fine-tuning MuRIL.",
            file=sys.stderr,
        )
        return 1

    class ScamDataset(Dataset):
        def __init__(self, rows: list[dict[str, Any]], tok: Any, max_len: int) -> None:
            self.rows = rows
            self.tok = tok
            self.max_len = max_len

        def __len__(self) -> int:
            return len(self.rows)

        def __getitem__(self, idx: int) -> dict[str, Any]:
            r = self.rows[idx]
            enc = self.tok(
                r["text"],
                truncation=True,
                padding="max_length",
                max_length=self.max_len,
                return_tensors="pt",
            )
            return {
                "input_ids": enc["input_ids"].squeeze(0),
                "attention_mask": enc["attention_mask"].squeeze(0),
                "labels": torch.tensor(LABEL2ID[r["label"]], dtype=torch.long),
            }

    tokenizer = AutoTokenizer.from_pretrained(args.model_name)

    # Check token length p95 on training set to verify max_length choice
    sample_lengths = [
        len(tokenizer.encode(r["text"], truncation=True, max_length=512))
        for r in train_rows[:2000]
    ]
    p95 = int(np.percentile(sample_lengths, 95))
    effective_max_len = min(args.max_length, max(64, math.ceil(p95 / 16) * 16))
    print(f"Token length p95={p95} -> effective max_length={effective_max_len}")

    train_loader = DataLoader(ScamDataset(train_rows, tokenizer, effective_max_len), batch_size=args.batch_size, shuffle=True)
    val_loader = DataLoader(ScamDataset(val_rows, tokenizer, effective_max_len), batch_size=args.batch_size)

    # Class weighting for imbalanced datasets
    counts = Counter(LABEL2ID[r["label"]] for r in train_rows)
    total = sum(counts.values())
    weights = torch.tensor(
        [total / (2.0 * max(1, counts.get(0, 0))), total / (2.0 * max(1, counts.get(1, 0)))],
        dtype=torch.float,
        device=device,
    )
    criterion = torch.nn.CrossEntropyLoss(weight=weights)
    print(f"Train class counts: {dict(counts)} | loss weights: {weights.tolist()}")

    model = AutoModelForSequenceClassification.from_pretrained(
        args.model_name,
        num_labels=2,
        id2label=ID2LABEL,
        label2id=LABEL2ID,
    ).to(device)

    optimizer = torch.optim.AdamW(model.parameters(), lr=args.lr, weight_decay=args.weight_decay)
    total_steps = len(train_loader) * args.epochs
    warmup_steps = int(total_steps * args.warmup_ratio)
    scheduler = get_linear_schedule_with_warmup(optimizer, warmup_steps, total_steps)

    out_dir = Path(args.output_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    use_fp16 = bool(args.fp16 and device.type == "cuda")
    scaler = torch.amp.GradScaler("cuda", enabled=use_fp16) if hasattr(torch, "amp") else None
    print(f"Mixed precision fp16 enabled: {use_fp16}")

    best_f1 = -1.0
    best_probs: list[float] = []
    epochs_no_improve = 0
    history: list[dict[str, float]] = []

    for epoch in range(1, args.epochs + 1):
        model.train()
        train_loss = 0.0
        for batch in train_loader:
            optimizer.zero_grad()
            ids = batch["input_ids"].to(device)
            mask = batch["attention_mask"].to(device)
            labels = batch["labels"].to(device)
            if use_fp16 and scaler is not None:
                with torch.amp.autocast("cuda", dtype=torch.float16):
                    logits = model(input_ids=ids, attention_mask=mask).logits
                    loss = criterion(logits, labels)
                scaler.scale(loss).backward()
                scaler.unscale_(optimizer)
                torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
                scaler.step(optimizer)
                scaler.update()
            else:
                logits = model(input_ids=ids, attention_mask=mask).logits
                loss = criterion(logits, labels)
                loss.backward()
                torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
                optimizer.step()
            scheduler.step()
            train_loss += loss.item()

        avg_train_loss = train_loss / max(1, len(train_loader))

        # Validation
        model.eval()
        val_preds: list[int] = []
        val_targets: list[int] = []
        val_probs: list[float] = []
        with torch.no_grad():
            for batch in val_loader:
                ids = batch["input_ids"].to(device)
                mask = batch["attention_mask"].to(device)
                labels = batch["labels"].to(device)
                logits = model(input_ids=ids, attention_mask=mask).logits
                probs = torch.softmax(logits, dim=-1)[:, 1].cpu().tolist()
                preds = [1 if p >= 0.5 else 0 for p in probs]
                val_probs.extend(probs)
                val_preds.extend(preds)
                val_targets.extend(labels.cpu().tolist())

        macro_f1 = float(f1_score(val_targets, val_preds, average="macro"))
        print(f"Epoch {epoch}/{args.epochs} | train_loss={avg_train_loss:.4f} | val_macro_f1={macro_f1:.4f}")
        history.append({"epoch": epoch, "train_loss": round(avg_train_loss, 4), "val_macro_f1": round(macro_f1, 4)})

        if macro_f1 > best_f1:
            best_f1 = macro_f1
            best_probs = val_probs
            epochs_no_improve = 0
            model.save_pretrained(str(out_dir), safe_serialization=True)
            tokenizer.save_pretrained(str(out_dir))
            print(f"  -> Saved new best checkpoint to {out_dir} (macro_f1={best_f1:.4f})")
        else:
            epochs_no_improve += 1
            if epochs_no_improve >= args.patience:
                print(f"Early stopping triggered after {epoch} epochs.")
                break

    # Calibrate scam threshold on VALIDATION set (never on test set!)
    val_targets_all = [LABEL2ID[r["label"]] for r in val_rows]
    best_thresh = 0.50
    best_thresh_f1 = -1.0
    for step in range(30, 86, 5):
        t = step / 100.0
        preds = [1 if p >= t else 0 for p in best_probs]
        score = float(f1_score(val_targets_all, preds, average="macro"))
        if score > best_thresh_f1:
            best_thresh_f1 = score
            best_thresh = t

    safe_thresh = max(0.15, round(min(0.35, best_thresh - 0.25), 2))
    meta = {
        "model_name": args.model_name,
        "model_version": args.model_version,
        "max_length": effective_max_len,
        "seed": args.seed,
        "epochs_requested": args.epochs,
        "learning_rate": args.lr,
        "batch_size": args.batch_size,
        "best_val_macro_f1": round(best_f1, 4),
        "calibrated_scam_threshold": best_thresh,
        "calibrated_safe_threshold": safe_thresh,
        "train_count": len(train_rows),
        "val_count": len(val_rows),
        "training_history": history,
    }
    (out_dir / "scameye_meta.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")
    print(f"Saved training metadata to {out_dir / 'scameye_meta.json'}")
    print(f"Calibrated validation thresholds -> scam>={best_thresh}, safe<={safe_thresh}")

    # Evaluate best checkpoint on untouched test set if available
    test_path = Path(args.test_file)
    if test_path.exists():
        print("Running untouched test-set evaluation...")
        from evaluate import run_evaluation  # local import

        run_evaluation(out_dir, test_path, BACKEND_ROOT / "reports")

    return 0


if __name__ == "__main__":
    sys.exit(main())
