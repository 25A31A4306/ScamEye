# ScamEYE v2.0 — Production Deployment Guide (DO NOT RUN WITHOUT APPROVAL)

## Architecture
- **Frontend (Static React + Vite + PWA):** Firebase Hosting (HTTPS global CDN)
- **Backend (FastAPI + optional MuRIL PyTorch checkpoint):** Google Cloud Run (managed container, HTTPS)
- **Fallback:** If `VITE_API_BASE_URL` is unset or Cloud Run is unreachable, the React frontend seamlessly uses its built-in rule-based engine (`rule-based-fallback`) and clearly labels results.

> **Cost Warning:** Google Cloud Run requires a GCP billing account (it has a free tier, but billing must be enabled). Do **not** deploy without explicit approval.

---

## Step 1: Prepare & Train MuRIL (Optional — for ML Mode)
1. Open `backend/training/ScamEYE_MuRIL_Colab.ipynb` in Google Colab with a **T4 GPU**.
2. Upload audited Telugu / Roman Telugu / code-mixed datasets to `backend/data/raw/`.
3. Run all cells and download `scameye-muril-artifacts.zip`.
4. Extract checkpoint into `backend/models/scameye-muril/` and reports into `backend/reports/`.

## Step 2: Build & Deploy FastAPI Backend to Cloud Run
```bash
cd backend
# Lightweight fallback API (no PyTorch weights):
gcloud run deploy scameye-api \
  --source . \
  --region asia-south1 \
  --allow-unauthenticated \
  --memory 512Mi \
  --set-env-vars "APP_ENV=production,ALLOWED_ORIGINS=https://YOUR_FIREBASE_DOMAIN.web.app"

# Full MuRIL ML API (after placing trained checkpoint in backend/models/scameye-muril):
# Build with --build-arg INSTALL_ML=true and allocate >= 2Gi RAM (4Gi recommended)
gcloud builds submit --tag gcr.io/YOUR_GCP_PROJECT/scameye-api \
  --config - . <<<'steps: [{name: "gcr.io/cloud-builders/docker", args: ["build","--build-arg","INSTALL_ML=true","-t","gcr.io/YOUR_GCP_PROJECT/scameye-api","."]}]'
gcloud run deploy scameye-api \
  --image gcr.io/YOUR_GCP_PROJECT/scameye-api \
  --region asia-south1 \
  --allow-unauthenticated \
  --memory 4Gi \
  --cpu 2 \
  --set-env-vars "APP_ENV=production,ALLOWED_ORIGINS=https://YOUR_FIREBASE_DOMAIN.web.app"
```

## Step 3: Deploy React Frontend to Firebase Hosting
```powershell
# In project root: C:\Users\ABC\OneDrive\Desktop\VYRA
Copy-Item .env.example .env.local
# Set VITE_API_BASE_URL=https://scameye-api-xxxx-el.a.run.app
npm.cmd run build
Copy-Item .firebaserc.example .firebaserc
# Set your Firebase project ID in .firebaserc
firebase deploy --only hosting
```

## Step 4: Post-Deployment Verification
1. Visit `https://YOUR_CLOUD_RUN_URL/health` and verify `status: "ok"`, `modelAvailable`, and `decisionMode`.
2. Visit `https://YOUR_FIREBASE_DOMAIN.web.app` and test:
   - `EN / తెలుగు` switch + refresh persistence
   - Checking Telugu, Roman Telugu, code-mixed, English scam and legitimate OTP advisory messages
   - Mobile viewports (`360px`, `390px`) and desktop (`1366px`, `1920px`).
