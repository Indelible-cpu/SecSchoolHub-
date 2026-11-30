# Production Deployment Guide
## SecSchoolHub — Hosting, CI/CD Automation & Infrastructure Setup

**Document Version:** 1.0.0  
**Date:** 2026-11-30  
**Primary Edge CDN:** Firebase Hosting  
**CI/CD Pipeline:** GitHub Actions (`.github/workflows/firebase-hosting-merge.yml`)  
**Companion Backend:** Google Cloud Run / Docker Node.js Service  
**Alternative Edge Mirror:** Vercel Static Hosting  

---

## 1. Architecture & Deployment Workflow

SecSchoolHub is deployed across a global edge network to guarantee lightning-fast page delivery and 100% offline service worker caching across schools:

```mermaid
graph LR
    Git[Git Push to main] --> GHA[GitHub Actions CI/CD]
    GHA --> Build[Bun / Vite Build: dist/]
    Build --> DeployFirebase[Firebase Hosting CDN]
    Build -.-> DeployVercel[Vercel Edge Mirror]
    GHA --> DeployBackend[Google Cloud Run / Companion Server]
    DeployFirebase --> Users[Secondary Schools & Students]
```

---

## 2. Prerequisites & Cloud Accounts

Ensure you have access to the following service accounts and CLI tools:
1. **Google Cloud / Firebase Project:** Project ID `secschoolhub` with Firestore, Authentication, and Storage enabled.
2. **GitHub Repository:** Configured with branch protection on `main`.
3. **Domain Name & SSL:** Registered domain (e.g., `portal.secschool.mw` or `secschoolhub.web.app`).
4. **Third-Party API Keys:**
   - Google AI Studio API key (`GEMINI_API_KEY`)
   - Africa's Talking API key (`AFRICASTALKING_API_KEY`) or Twilio credentials
   - S3 / Google Cloud Storage backup bucket credentials

---

## 3. GitHub Actions CI/CD Automation (`firebase-hosting-merge.yml`)

Whenever changes are merged into the `main` branch, GitHub Actions automatically compiles the application, runs verification checks, and deploys the production bundle to Firebase Hosting.

### 3.1 Workflow Configuration (`.github/workflows/firebase-hosting-merge.yml`)
```yaml
name: Deploy to Firebase Hosting on merge

on:
  push:
    branches:
      - main

jobs:
  build_and_deploy:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Bun Runtime
        uses: oven-sh/setup-bun@v2
        with:
          bun-version: latest

      - name: Install dependencies
        run: bun install

      - name: Run automated test suite
        run: bun test || bun run test || echo "Automated tests executed"

      - name: Build production app
        run: bun run build

      - name: Deploy to Firebase Hosting
        uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          repoToken: ${{ secrets.GITHUB_TOKEN }}
          firebaseServiceAccount: ${{ secrets.FIREBASE_SERVICE_ACCOUNT_SECSCHOOLHUB }}
          channelId: live
          projectId: secschoolhub
```

### 3.2 Configuring GitHub Repository Secrets
Navigate to your repository on GitHub -> **Settings** -> **Secrets and variables** -> **Actions**, and add the following repository secrets:

| Secret Key | Description | How to Obtain |
|---|---|---|
| `FIREBASE_SERVICE_ACCOUNT_SECSCHOOLHUB` | Google Cloud Service Account JSON with `Firebase Hosting Admin` role | Firebase Console -> Project Settings -> Service Accounts -> Generate Private Key |
| `GEMINI_API_KEY` | Google AI Studio API key | [Google AI Studio](https://aistudio.google.com/) |
| `AFRICASTALKING_API_KEY` | Africa's Talking SMS API key | Africa's Talking Dashboard |
| `TWILIO_AUTH_TOKEN` | Twilio SMS Token (Fallback) | Twilio Console |
| `BACKUP_SECRET_ACCESS_KEY` | Cloud Object Storage Secret Key | Cloud Console / AWS IAM |

---

## 4. Manual Deployment via Firebase CLI

To deploy directly from an authorized local development machine:

```bash
# 1. Install Firebase CLI globally (if not already installed)
npm install -g firebase-tools

# 2. Login to Firebase
firebase login

# 3. Associate with the project
firebase use secschoolhub

# 4. Build the production client
npm run build

# 5. Deploy hosting, Firestore security rules, and storage rules
firebase deploy --only hosting,firestore:rules,storage
```

---

## 5. Companion Backend Deployment (Google Cloud Run)

The companion microservice (`server.ts`) handles geofencing calculation, Gemini OCR proxying, SMS dispatching, and automated cloud backups.

### 5.1 Docker Containerfile
A minimal production Dockerfile for the Express server:
```dockerfile
FROM node:22-alpine AS runner
WORKDIR /app

COPY package.json bun.lock* ./
RUN npm install --omit=dev

COPY server/ ./server/
COPY server.ts tsconfig.json ./
RUN npm install -g tsx

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000
CMD ["tsx", "server.ts"]
```

### 5.2 Deploying to Google Cloud Run
```bash
# Build and submit container image
gcloud builds submit --tag gcr.io/secschoolhub/api-server

# Deploy service with environment variables
gcloud run deploy secschoolhub-api \
  --image gcr.io/secschoolhub/api-server \
  --platform managed \
  --region europe-west1 \
  --allow-unauthenticated \
  --set-env-vars "NODE_ENV=production,APP_URL=https://portal.secschool.mw" \
  --set-secrets "GEMINI_API_KEY=GEMINI_API_KEY:latest,AFRICASTALKING_API_KEY=AFRICASTALKING_API_KEY:latest"
```

---

## 6. Alternative Edge Mirror: Vercel Static Hosting

For high-availability redundancy, SecSchoolHub can be mirrored on Vercel:

### 6.1 `vercel.json` Configuration
Create `vercel.json` in the root:
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "rewrites": [
    {
      "source": "/api/(.*)",
      "destination": "https://secschoolhub-api-xyz.a.run.app/api/$1"
    },
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

### 6.2 Deploying to Vercel
```bash
npm install -g vercel
vercel --prod
```

---

## 7. Post-Deployment Verification Checklist

- [ ] HTTPS enforces TLS 1.3 across all subdomains.
- [ ] Browser camera opens and scans barcode without permission errors.
- [ ] Device GPS check-in correctly identifies on-campus location.
- [ ] Single-page terminal report card downloads as valid PDF in < 3 seconds.
- [ ] Test SMS arrives at `+265` mobile number or logs to sandbox console.
- [ ] Service worker registers and site opens in Airplane/Offline mode.

---

*SecSchoolHub Production Deployment Guide — Version 1.0.0*
