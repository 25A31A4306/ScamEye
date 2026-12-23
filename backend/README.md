# ScamEYE v2.0 — FastAPI Backend & MuRIL Training Pipeline

Python backend providing hybrid ML (`google/muril-base-cased`) + explainable rule-based scam detection for **Telugu Unicode**, **Roman Telugu**, **Telugu-English code-mixed text**, and **English**.

## Structure
```text
backend/
├── app/
│   ├── main.py                  # FastAPI app, CORS, security headers
│   ├── config.py                # Env-driven configuration
│   ├── schemas.py               # Pydantic request/response models
│   ├── routes/
│   │   ├── health.py            # GET /health
│   │   └── analyze.py           # POST /analyze (rate-limited, privacy-safe logs)
│   ├── services/
│   │   ├── preprocessing.py     # Unicode NFC, zero-width stripping, PII redaction
│   │   ├── rule_engine.py       # Explainable weighted rule engine (Python parity)
│   │   ├── model_service.py     # MuRIL checkpoint loader (zero fake predictions)
│   │   └── hybrid_detector.py   # Calibrated hybrid + disagreement policy
│   └── utils/
│       └── language_detection.py
├── training/
│   ├── prepare_dataset.py       # Dedup, near-dup cluster split, PII scrub, manifest
│   ├── train.py                 # Fine-tune google/muril-base-cased
│   ├── evaluate.py              # Metrics, per-language stats, confusion matrix PNG
│   └── ScamEYE_MuRIL_Colab.ipynb
├── data/
│   ├── synthetic/scameye_seed_36.json
│   └── dataset_manifest.json
├── models/MODEL_CARD.md         # Status: PENDING TRAINING (no checkpoint yet)
├── tests/test_backend.py
├── deploy/cloudrun.md
├── requirements.txt             # FastAPI runtime (Python 3.11–3.14)
├── requirements-ml.txt          # Full PyTorch + Transformers stack (Python 3.11/3.12)
└── Dockerfile
```

## Run Locally
```powershell
python -m venv backend\.venv
backend\.venv\Scripts\pip.exe install -r backend\requirements.txt
backend\.venv\Scripts\pytest.exe backend\tests\test_backend.py -v
backend\.venv\Scripts\uvicorn.exe app.main:app --app-dir backend --host 127.0.0.1 --port 8000
```

## Endpoints
- `GET /health` — Backend status, model availability, active decision mode (`hybrid-ml-rule` vs `rule-based-fallback`).
- `POST /analyze` — Accepts `{ "message": "..." }`, returns frontend-compatible structured risk assessment without logging raw message text.
