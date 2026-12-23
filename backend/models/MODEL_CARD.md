# ScamEYE MuRIL Model Card

> **STATUS: PENDING TRAINING — NO FINE-TUNED CHECKPOINT EXISTS YET.**
> Do NOT claim this model is trained or cite accuracy metrics until `backend/training/train.py` has been executed on an audited multilingual dataset and `backend/reports/evaluation_report.json` is generated from real test-set runs.

## Model Details
- **Model Name:** `scameye-muril-v2.0` (planned)
- **Base Model:** [`google/muril-base-cased`](https://huggingface.co/google/muril-base-cased)
- **Base License:** Apache License 2.0
- **Architecture:** BERT-base bidirectional encoder (~236M parameters, 12 layers, 768 hidden size, 197,285 WordPiece vocab)
- **Task:** Binary sequence classification (`SAFE` = 0, `SCAM` = 1), combined with ScamEYE's explainable rule engine (`hybrid-v2.0`) to produce `SAFE` / `SUSPICIOUS` / `SCAM`.

## Fine-Tuning Dataset & Provenance
See `backend/data/dataset_manifest.json`.
Planned public sources verified by license check:
- `ucirvine/sms_spam` (CC BY 4.0) — English SMS spam/ham
- `bolewara/hinglish-scam-text-dataset` (CC BY 4.0) — Indian KYC/UPI/loan patterns
- `junioralive/india-spam-sms-classification` (MIT) — Indian domestic SMS spam/ham
- Internal synthetic seed (`backend/data/synthetic/scameye_seed_36.json`) — explicitly marked `is_synthetic: true` (36 examples; **not** sufficient alone for training)

**Known Data Gaps:** Large, audited real-world **Telugu Unicode**, **Roman Telugu**, and **Telugu-English code-mixed** SMS/WhatsApp corpora with verified licenses are still required before claiming broad regional-language accuracy.

## Supported Languages (Target)
1. Telugu script (`తెలుగు`)
2. Roman Telugu (transliterated Telugu in Latin letters)
3. Telugu-English code-mixed
4. English

## Training Configuration (Template — Not Yet Executed)
- Optimizer: AdamW (`lr=2e-5`, `weight_decay=0.01`, linear warmup `0.1`)
- Loss: Class-weighted CrossEntropyLoss
- Epochs: `4` with early stopping (`patience=2` on validation Macro F1)
- Max sequence length: dynamic p95 rounded up, capped at `192`
- Random seed: `42`
- Threshold calibration: validation-set sweep (`scameye_meta.json`), never test set

## Evaluation Metrics
*Not yet evaluated — run `backend/training/ScamEYE_MuRIL_Colab.ipynb` on GPU and attach real outputs from `backend/reports/evaluation_report.json`.*

## Limitations & Ethical Considerations
- Cannot guarantee detection of novel, zero-day, image-based (OCR), or voice scams.
- Low risk scores do **not** guarantee safety; users should never share OTPs or UPI PINs.
- Ambiguous messages or ML/rule disagreements are intentionally surfaced as `SUSPICIOUS`.
- Do not log or persist raw user messages without explicit user consent.
