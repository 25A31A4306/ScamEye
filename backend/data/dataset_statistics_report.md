# ScamEYE v2.0 — Dataset Statistics & Audit Report

> **Generated strictly from real executed output of `backend/training/prepare_dataset.py --seed 42`.**
> Zero synthetic rows were mixed into the `7,186` real-world splits below.

## 1. Verified Public Sources Downloaded (`backend/data/raw/`)

| Source ID | Dataset | Raw Rows | License | Status |
|---|---|---:|---|---|
| `uci_sms_spam` | UCI SMS Spam Collection (`archive.ics.uci.edu/static/public/228`) | `5,574` | `CC BY 4.0` | **Downloaded & Audited** |
| `hinglish_scam_text` | `bolewara/hinglish-scam-text-dataset` (`data.json`) | `3,787` | `CC BY 4.0` | **Downloaded & Audited** |
| `india_spam_sms_github` | `junioralive/india-spam-sms-classification` (`spam_ham_india.csv`) | `2,267` | `MIT` | **Downloaded & Audited** |
| **Total Raw Combined** | | **`11,628`** | | |

### Excluded / Skipped Sources
- **`shshnk158/Multilingual-SMS-spam-detection-using-RNN` (GitHub):** Checked GitHub API — `license: null`. **Excluded** pending explicit author permission/license.
- **`Ridham115/indian-scam-sms-synthetic-audited` (Hugging Face):** Explicitly synthetic (`is_synthetic: true`); **not** mixed into the real-world training set.

### Separate Synthetic Smoke Seed
- **`backend/data/synthetic/scameye_seed_36.json`:** `36` internal synthetic messages (`10` Telugu Unicode, `10` Roman Telugu, `6` Telugu-English code-mixed, `10` safe/edge cases). Explicitly marked `is_synthetic: true` and **kept separate** from real-world counts.

## 2. Deduplication, PII Redaction & Leakage Prevention

- **Unicode normalization:** `NFC` + invisible zero-width character stripping.
- **PII redaction:** Emails → `<EMAIL>`, Indian phone numbers → `<PHONE>`, 12–16 digit card/Aadhaar-like sequences → `<ID_OR_CARD>`, OTP/PIN/code numbers → `<CODE>`.
- **Exact duplicates removed:** **`4,365`** (primarily overlap between `hinglish_scam_text` and `uci_sms_spam`).
- **Near-duplicates grouped (token Jaccard ≥ `0.85`):** **`111`** (`7,075` unique clusters).
- **Splitting strategy:** Stratified cluster-aware split (`seed=42`) — **no cluster is shared across train/validation/test**.
- **Final unique real-world records:** **`7,186`** (`77` short/blank rows filtered out after cleaning).

## 3. Split, Class & Language Distribution (Real-World Only)

| Split | Total | `SAFE` (0) | `SCAM` (1) | Scam % | English | Roman Telugu | Telugu | Telugu-English | Unknown |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **Train** | `5,022` | `4,053` | `969` | `19.3%` | `5,020` | `1` | `0` | `0` | `1` |
| **Validation** | `1,078` | `868` | `210` | `19.5%` | `1,078` | `0` | `0` | `0` | `0` |
| **Test (untouched)** | `1,086` | `867` | `219` | `20.2%` | `1,086` | `0` | `0` | `0` | `0` |
| **Total** | **`7,186`** | **`5,788`** | **`1,398`** | **`19.5%`** | **`7,184`** | **`1`** | **`0`** | **`0`** | **`1`** |

## 4. Critical Quality Caveats & Missing Data

1. **Severe Regional-Language Gap (BLOCKER for claiming Telugu ML accuracy):**
   - `Telugu` Unicode real-world rows: **`0`**
   - `Roman Telugu` real-world rows: **`1`** (likely accidental English/Hinglish overlap)
   - `Telugu-English` real-world rows: **`0`**
   - Training MuRIL solely on these `7,186` real rows yields a strong **English / Hinglish-adjacent** baseline, **NOT** a validated Telugu scam detector. Follow [ANNOTATION_GUIDE.md](ANNOTATION_GUIDE.md) to collect & audit ≥ 500–1,500 real messages per Telugu category before claiming Telugu generalization.
2. **Class Imbalance:** `SAFE:SCAM ≈ 4.14:1` (`80.5%` vs `19.5%`). Handled by class-weighted `CrossEntropyLoss` in `train.py` and Macro-F1 early stopping.
3. **Label-Shift Caveat:** `spam_ham_india.csv` labels promotional telecom SMS (e.g., Airtel free 2GB offers) as `spam`, which `prepare_dataset.py` maps to `SCAM`. Review or relabel promotional vs financial-fraud messages before final production calibration.
