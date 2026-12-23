# ScamEYE v2.0

> **Understand the Message. Detect the Scam. Stay Protected.**
> *సందేశాన్ని అర్థం చేసుకోండి. మోసాన్ని గుర్తించండి. సురక్షితంగా ఉండండి.*

**JNTUK ZEITGEIST'26 — Problem Statement CS10**

An accessible, bilingual (**English & Telugu**) hybrid scam detection web application combining a **FastAPI + Google MuRIL (`google/muril-base-cased`) backend** (when a trained checkpoint is available) with an **explainable rule-based baseline** supporting **Telugu script**, **Roman Telugu**, **Telugu-English code-mixed text**, and **English**.

> **Current ML Status (Honest Disclosure):** The backend, dataset pipeline, training script, evaluation suite, and Google Colab T4 GPU notebook are complete. **No fine-tuned MuRIL checkpoint exists locally yet** (local machine has no NVIDIA CUDA GPU and runs Python 3.14.7 with ~6.4 GB free RAM). Until you run `backend/training/ScamEYE_MuRIL_Colab.ipynb` and place the trained checkpoint in `backend/models/scameye-muril/`, the app runs transparently in **`rule-based-fallback`** mode and never shows fake ML predictions.

---

## Key Features

- **Elegant High-Contrast Light & Nude Palette** — Warm ivory canvas (`#FAF6F1`), soft cream cards (`#FFFFFF`), warm sand borders (`#E3D5C3`), and deep espresso charcoal dark accents (`#1F1B18`) for calm readability and strong accessibility contrast.
- **Persistent English ↔ Telugu Interface Toggle (`EN / తెలుగు`)** — Translates navigation and all 7 pages seamlessly, saved in `localStorage`. Interface language is strictly independent from message-analysis language detection.
- **Beginner-Friendly Controls** — Prominent **`CHECK MESSAGE`**, **`Paste Message`**, **`CHECK ANOTHER MESSAGE`**, and **`HELP & Safety`** labels with large `44px–52px` touch targets, crisp keyboard focus rings, and readable `≥12px` labels.
- **7 Complete Responsive Pages**:
  1. **Dashboard** — 3-step quick guide, live local KPI counts, scan distribution chart, language breakdown, flagged categories, recent checks, and one-click **"Test 36 Sample Messages"**.
  2. **Check Message** — Large input textarea, clipboard paste, clear button, live message-language detection, and 36 synthetic test examples.
  3. **Results** — Risk score gauge (`0–100`), `SAFE` / `SUSPICIOUS` / `SCAM` badge, XSS-safe highlighted phrases, URL check, bilingual explanations, safety recommendations, and indicator breakdown.
  4. **Scam Types** — Searchable guide covering 8 common fraud categories in English and Telugu.
  5. **History** — Private `localStorage` scan history with search, filter, inspect, delete, JSON export (`scameye-history-*.json`), and confirmed clear-all.
  6. **HELP & Safety** — Quick usage help, official `1930` / `cybercrime.gov.in` emergency banner, bilingual safety rules, and a 3-question scam-spotting quiz.
  7. **About ScamEYE** — Problem statement CS10, 5-step architecture pipeline, tech stack, honest limitations, and future roadmap.
- **Honest Explainable Detection Engine** (`src/engine/scamDetector.js`) — Rule-based baseline (`v1.0-baseline`) covering Telugu Unicode, Roman Telugu, Telugu-English code-mixed, and English. Does *not* claim to be a trained AI model and never guarantees a message is safe.
- **PWA-Ready** — Includes `manifest.json`, SVG eye-shield `favicon.svg`, and production service worker (`public/sw.js`).

---

## Local Development

```powershell
# Install dependencies
npm.cmd install

# Run automated tests (36 synthetic multilingual cases + unit checks)
npm.cmd test

# Start development server
npm.cmd run dev

# Build production bundle
npm.cmd run build
```

---

## Firebase Hosting Deployment

```powershell
npm.cmd install -g firebase-tools
firebase login
Copy-Item .firebaserc.example .firebaserc
# Set your Firebase project ID inside .firebaserc
npm.cmd run build
firebase deploy --only hosting
```

All analytics and message checks run locally inside the browser—zero paid APIs and zero localhost dependencies after deployment.
