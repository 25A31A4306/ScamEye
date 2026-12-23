"""
ScamEYE v2.0 — Untouched Test-Set Evaluation & Per-Language Metrics Script.

Saves:
- backend/reports/evaluation_report.json
- backend/reports/classification_report.txt
- backend/reports/per_language_metrics.json
- backend/reports/confusion_matrix.png
"""

from __future__ import annotations

import argparse
import json
import sys
from collections import defaultdict
from pathlib import Path
from typing import Any

BACKEND_ROOT = Path(__file__).resolve().parents[1]
LABEL2ID = {"SAFE": 0, "SCAM": 1}

ADVISORY_SANITY_CHECKS = [
    "Never share your OTP with anyone, including bank staff.",
    "Do not share your UPI PIN or scan QR codes to receive money.",
    "భద్రతా సూచన: మీ బ్యాంక్ OTP లేదా UPI పిన్ నంబర్‌ను ఎవరికీ చెప్పకండి.",
    "Evvariki OTP share cheyakandi, unknown link click cheyakandi.",
]


def load_jsonl(path: Path) -> list[dict[str, Any]]:
    rows: list[dict[str, Any]] = []
    with path.open("r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line:
                rows.append(json.loads(line))
    return rows


def run_evaluation(model_dir: Path, test_file: Path, reports_dir: Path) -> dict[str, Any]:
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    import numpy as np
    import torch
    from sklearn.metrics import (
        accuracy_score,
        classification_report,
        confusion_matrix,
        f1_score,
        precision_score,
        recall_score,
    )
    from transformers import AutoModelForSequenceClassification, AutoTokenizer

    reports_dir.mkdir(parents=True, exist_ok=True)
    test_rows = load_jsonl(test_file)
    if not test_rows:
        raise ValueError(f"Test set is empty: {test_file}")

    meta_path = model_dir / "scameye_meta.json"
    meta = json.loads(meta_path.read_text(encoding="utf-8")) if meta_path.exists() else {}
    threshold = float(meta.get("calibrated_scam_threshold", 0.5))
    max_len = int(meta.get("max_length", 192))

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    tokenizer = AutoTokenizer.from_pretrained(str(model_dir))
    model = AutoModelForSequenceClassification.from_pretrained(str(model_dir)).to(device)
    model.eval()

    def score_texts(texts: list[str]) -> tuple[list[float], float]:
        import time

        probs_out: list[float] = []
        batch_size = 32
        t0 = time.perf_counter()
        with torch.no_grad():
            for i in range(0, len(texts), batch_size):
                enc = tokenizer(
                    texts[i : i + batch_size],
                    truncation=True,
                    padding=True,
                    max_length=max_len,
                    return_tensors="pt",
                )
                enc = {k: v.to(device) for k, v in enc.items()}
                logits = model(**enc).logits
                probs = torch.softmax(logits, dim=-1)[:, 1].cpu().tolist()
                probs_out.extend(probs)
        elapsed_ms = (time.perf_counter() - t0) * 1000.0
        avg_ms_per_msg = elapsed_ms / max(1, len(texts))
        return probs_out, round(avg_ms_per_msg, 3)

    y_true = [LABEL2ID[r["label"]] for r in test_rows]
    scam_probs, avg_latency_ms = score_texts([r["text"] for r in test_rows])
    y_pred = [1 if p >= threshold else 0 for p in scam_probs]

    cm = confusion_matrix(y_true, y_pred, labels=[0, 1])
    tn, fp, fn, tp = (int(cm[0, 0]), int(cm[0, 1]), int(cm[1, 0]), int(cm[1, 1]))
    fpr = fp / (fp + tn) if (fp + tn) > 0 else 0.0
    fnr = fn / (fn + tp) if (fn + tp) > 0 else 0.0

    # Per-language breakdown
    by_lang: dict[str, list[int]] = defaultdict(list)
    for idx, row in enumerate(test_rows):
        by_lang[row.get("language", "Unknown")].append(idx)

    per_language: dict[str, Any] = {}
    for lang, indices in sorted(by_lang.items()):
        lt = [y_true[i] for i in indices]
        lp = [y_pred[i] for i in indices]
        per_language[lang] = {
            "count": len(indices),
            "safe_count": lt.count(0),
            "scam_count": lt.count(1),
            "sufficient_sample_size": len(indices) >= 30,
            "accuracy": round(float(accuracy_score(lt, lp)), 4) if len(indices) >= 30 else None,
            "precision_scam": round(float(precision_score(lt, lp, zero_division=0)), 4) if len(indices) >= 30 else None,
            "recall_scam": round(float(recall_score(lt, lp, zero_division=0)), 4) if len(indices) >= 30 else None,
            "macro_f1": round(float(f1_score(lt, lp, average="macro", zero_division=0)), 4) if len(indices) >= 30 else None,
            "note": None if len(indices) >= 30 else "Insufficient real test samples (<30); metric suppressed to avoid misleading claims.",
        }

    # Check benign OTP safety advisories
    advisory_probs, _ = score_texts(ADVISORY_SANITY_CHECKS)
    advisory_results = [
        {
            "message": msg,
            "scam_probability": round(prob, 4),
            "predicted": "SCAM" if prob >= threshold else "SAFE",
        }
        for msg, prob in zip(ADVISORY_SANITY_CHECKS, advisory_probs)
    ]

    report_txt = classification_report(
        y_true, y_pred, target_names=["SAFE", "SCAM"], digits=4, zero_division=0
    )
    (reports_dir / "classification_report.txt").write_text(report_txt, encoding="utf-8")
    (reports_dir / "per_language_metrics.json").write_text(
        json.dumps(per_language, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    # Save confusion matrix chart (warm nude + espresso theme)
    fig, ax = plt.subplots(figsize=(5.2, 4.4))
    fig.patch.set_facecolor("#FAF6F1")
    ax.set_facecolor("#FFFFFF")
    im = ax.imshow(cm, cmap="Oranges")
    ax.set_xticks([0, 1])
    ax.set_yticks([0, 1])
    ax.set_xticklabels(["SAFE", "SCAM"], fontweight="bold", color="#1F1B18")
    ax.set_yticklabels(["SAFE", "SCAM"], fontweight="bold", color="#1F1B18")
    ax.set_xlabel("Predicted Label", fontweight="bold", color="#1F1B18")
    ax.set_ylabel("True Label", fontweight="bold", color="#1F1B18")
    ax.set_title("ScamEYE MuRIL — Test Confusion Matrix", fontweight="bold", color="#1F1B18")
    for r_idx in range(2):
        for c_idx in range(2):
            val = int(cm[r_idx, c_idx])
            color = "white" if val > np.max(cm) * 0.55 else "#1F1B18"
            ax.text(c_idx, r_idx, str(val), ha="center", va="center", fontsize=14, fontweight="bold", color=color)
    fig.colorbar(im, ax=ax, fraction=0.046, pad=0.04)
    fig.tight_layout()
    fig.savefig(reports_dir / "confusion_matrix.png", dpi=160)
    plt.close(fig)

    summary = {
        "model_version": meta.get("model_version", "unknown"),
        "model_name": meta.get("model_name", "google/muril-base-cased"),
        "threshold_used": threshold,
        "test_count": len(test_rows),
        "avg_inference_latency_ms_per_message": avg_latency_ms,
        "device": str(device),
        "metrics": {
            "accuracy": round(float(accuracy_score(y_true, y_pred)), 4),
            "precision_scam": round(float(precision_score(y_true, y_pred, zero_division=0)), 4),
            "recall_scam": round(float(recall_score(y_true, y_pred, zero_division=0)), 4),
            "macro_f1": round(float(f1_score(y_true, y_pred, average="macro", zero_division=0)), 4),
            "weighted_f1": round(float(f1_score(y_true, y_pred, average="weighted", zero_division=0)), 4),
            "false_positive_rate": round(fpr, 4),
            "false_negative_rate": round(fnr, 4),
        },
        "confusion_matrix": {"tn": tn, "fp": fp, "fn": fn, "tp": tp},
        "advisory_sanity_checks": advisory_results,
    }
    (reports_dir / "evaluation_report.json").write_text(
        json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"Evaluation complete. Reports saved in {reports_dir}")
    return summary


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--model-dir", default=str(BACKEND_ROOT / "models" / "scameye-muril"))
    parser.add_argument("--test-file", default=str(BACKEND_ROOT / "data" / "test" / "test.jsonl"))
    parser.add_argument("--reports-dir", default=str(BACKEND_ROOT / "reports"))
    args = parser.parse_args()

    run_evaluation(Path(args.model_dir), Path(args.test_file), Path(args.reports_dir))
    return 0


if __name__ == "__main__":
    sys.exit(main())
