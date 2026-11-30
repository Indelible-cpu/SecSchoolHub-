# Deployment & Operations Guide
## SecSchoolHub Production Setup, Hosting & Maintenance

**Document Version:** 1.0.0  
**Target Environment:** Linux / Ubuntu 22.04 LTS, Docker, Google Cloud Run, Firebase  
**Author:** Indelible Technologies  

---

## 1. System Prerequisites

Before deploying SecSchoolHub to production, ensure you have:
1. **Server Environment**: Linux server (Ubuntu 22.04 LTS, Debian 12) or a Google Cloud Run container environment with **Node.js 20+** installed.
2. **Firebase Account**: A Google Cloud / Firebase project configured with:
   - **Firebase Authentication** (Email/Password provider enabled).
   - **Cloud Firestore** (Initialized in Production Mode).
   - **Cloud Storage** (For student portraits and digital library documents).
3. **Domain Name & SSL Certificate**: A custom domain (e.g. `portal.school.mw`) with valid SSL/TLS certificates (Let's Encrypt / Certbot).
   > [!IMPORTANT]
   > HTTPS is strictly mandatory in production. Modern web browsers permanently block Camera APIs (`getUserMedia`), Geolocation GPS APIs, and PWA Service Workers on non-HTTPS origins.
4. **Third-Party API Accounts**:
   - **Google AI Studio API Key**: For Gemini AI book cover OCR scanning.
   - **Africa's Talking / Twilio**: Active SMS credentials for Malawian mobile networks (`+265`).

---

## 2. Firebase Rules & Infrastructure Deployment

### 2.1 Install Firebase CLI
```bash
npm install -g firebase-tools
firebase login
```

### 2.2 Associate Project
In the root directory `SecSchoolHub/`, link your Firebase project:
```bash
firebase use --add <YOUR_FIREBASE_PROJECT_ID>
```

### 2.3 Deploy Firestore & Storage Security Rules
Deploy the strict enterprise security rules included in the repository:
```bash
# Deploys firestore.rules and storage.rules
firebase deploy --only firestore:rules,storage:rules
```

Verify that rules deploy successfully. These rules enforce data invariants, multi-tenant boundaries, and role permissions.

---

## 3. Production Environment Configuration

Create a production `.env` file in the application root:

```ini
# Node Environment
NODE_ENV=production
PORT=3000

# Application Public URL
APP_URL=https://portal.school.mw

# Google Gemini API
GEMINI_API_KEY=AIzaSy...

# Live SMS Gateway (Africa's Talking)
AFRICASTALKING_USERNAME=secschool_mw
AFRICASTALKING_API_KEY=atsk_...
AFRICASTALKING_SENDER_ID=SECSCHOOL

# Web Push Notification VAPID Keys
VAPID_PUBLIC_KEY=BNC...
VAPID_PRIVATE_KEY=...
VAPID_SUBJECT=mailto:admin@school.mw

# External Secure Cloud Backup Bucket (Optional S3/GCS)
BACKUP_BUCKET_NAME=secschoolhub-backups-production
BACKUP_BUCKET_ENDPOINT=https://s3.eu-west-2.amazonaws.com
BACKUP_BUCKET_REGION=eu-west-2
BACKUP_ACCESS_KEY_ID=AKIA...
BACKUP_SECRET_ACCESS_KEY=...
```

---

## 4. Building the Application

Compile the TypeScript backend and bundle the Vite production frontend:

```bash
# Install dependencies
npm ci

# Type-check and build Vite PWA bundle into /dist
npm run build
```

The compiled single-page application and service worker assets will be emitted into `dist/`.

---

## 5. Deployment Architectures

### Option A: Standard Linux VPS Deployment with PM2 & Nginx (Recommended for On-Premise / Local Datacenters)

#### 1. Process Manager (PM2)
Install PM2 globally to maintain the Express service:
```bash
npm install -g pm2
pm2 start server.ts --name "secschoolhub" --interpreter tsx
pm2 save
pm2 startup
```

#### 2. Nginx Reverse Proxy Configuration
Create an Nginx server block `/etc/nginx/sites-available/secschoolhub`:

```nginx
server {
    server_name portal.school.mw;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    client_max_body_size 50M;
}
```

Enable the configuration and issue SSL:
```bash
sudo ln -s /etc/nginx/sites-available/secschoolhub /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
sudo certbot --nginx -d portal.school.mw
```

---

### Option B: Containerized Google Cloud Run Deployment

SecSchoolHub is fully container-ready.

#### 1. Dockerfile
Create `Dockerfile`:
```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --only=production
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server ./server
COPY --from=builder /app/server.ts ./
COPY --from=builder /app/public ./public
EXPOSE 3000
CMD ["npm", "start"]
```

#### 2. Deploy to Cloud Run
```bash
gcloud builds submit --tag gcr.io/<PROJECT_ID>/secschoolhub
gcloud run deploy secschoolhub \
  --image gcr.io/<PROJECT_ID>/secschoolhub \
  --platform managed \
  --region europe-west1 \
  --allow-unauthenticated \
  --port 3000
```

---

## 6. Scheduled Maintenance & Automated Backups

### 6.1 Automated Daily Snapshot Cron
To trigger daily automated snapshot backups at 23:00 local time, configure a system cron:

```bash
# Open crontab
crontab -e

# Add daily backup trigger
0 23 * * * curl -X POST -H "Authorization: Bearer $(cat /root/.backup_token)" http://localhost:3000/api/backup/upload > /var/log/secschoolhub_backup.log 2>&1
```

### 6.2 Health & Status Checks
Monitor server status:
```bash
curl -I https://portal.school.mw/api/sms/status
```

---

## 7. Troubleshooting & Recovery

| Issue | Cause | Resolution |
|:------|:------|:-----------|
| **Camera or GPS rejected** | Site served over plain HTTP | Migrate to HTTPS with a valid SSL certificate. |
| **SMS fails to deliver** | Invalid international phone format | Ensure recipient numbers follow `+265` formatting (e.g. `+265991234567`). |
| **Firestore Permission Denied** | User email not verified or role missing | Verify user email in Firebase Auth and confirm role in `/schools/{id}/teachers`. |
| **Out of memory during large PDF export** | Large class batch (> 200 students) | Export report cards by stream (max 60–80 students per batch) to keep browser memory usage within limits. |

---

*SecSchoolHub Deployment Guide — Indelible Technologies*
