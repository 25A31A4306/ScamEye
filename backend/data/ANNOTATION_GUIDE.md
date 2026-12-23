# ScamEYE — Telugu & Roman Telugu Data Annotation Guide

Publicly licensed Telugu SMS/WhatsApp scam datasets are scarce. Use this workflow to build a high-integrity, consent-safe Telugu Unicode, Roman Telugu, and Telugu-English code-mixed dataset before claiming generalizable Telugu ML accuracy.

## Target Minimum Collection (Real-World Audited)
| Language Format | Min `SAFE` | Min `SCAM` | Total Target |
|---|---:|---:|---:|
| **Telugu Unicode (`తెలుగు`)** | 300 | 300 | **600+** |
| **Roman Telugu** | 300 | 300 | **600+** |
| **Telugu-English Code-Mixed** | 300 | 300 | **600+** |

## Safe Collection Sources
- Consented SMS/WhatsApp forwards donated by volunteers (strip sender numbers, names, account digits, and OTP codes before saving!).
- Public cybercrime awareness advisories published by police/CERT-In/banks (with attribution & permitted reuse).
- **Do NOT** scrape private chats, paywalled databases, or repos without a clear license (`license: null`).

## CSV Schema (`backend/data/raw/telugu_annotation_template.csv`)
| Column | Allowed Values | Notes |
|---|---|---|
| `text` | UTF-8 message text | Scrub real names, phone numbers, Aadhaar/PAN, OTPs |
| `label` | `SAFE` or `SCAM` | Binary label for MuRIL fine-tuning |
| `language` | `Telugu`, `Roman Telugu`, `Telugu-English`, `English` | Primary script/mix |
| `scam_category` | `otp_theft`, `upi_fraud`, `kyc_scam`, `fake_bank_alert`, `lottery_prize`, `fake_job`, `investment_fraud`, `phishing_url`, `fake_support`, `loan_fraud`, `legitimate`, `advisory` | Fine-grained tag |
| `source` | e.g., `volunteer_consent_batch1`, `police_advisory` | Provenance record |
| `notes` | Optional review note | Record ambiguous cases / disagreements |

## Critical Hard-Negative Examples to Include in `SAFE`
Include real legitimate messages containing scam-like words so MuRIL learns **context**, not keyword memorization:
- Genuine bank OTP notices (`"482910 is your OTP. Never share with anyone."`)
- Security warnings in Telugu (`"ఎవరికీ OTP చెప్పకండి"`) & Roman Telugu (`"fake message nammakandi"`)
- Normal bank credit/debit/EMI statements and class/work links

## Quality Check Before Merging
1. Two annotators independently label a 10% sample — resolve disagreements and target **Cohen's κ ≥ 0.80**.
2. Save finalized audited file to `backend/data/raw/telugu_audited_real.csv`.
3. Re-run `python backend/training/prepare_dataset.py --seed 42` to update splits and `dataset_manifest.json` cleanly with zero leakage.
