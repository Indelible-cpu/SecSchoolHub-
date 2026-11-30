# Disaster Recovery & Rollback Runbook
## SecSchoolHub — Incident Management, Failover Procedures & RCA Protocol

**Document Version:** 1.0.0  
**Date:** 2026-11-30  
**Scope:** Firebase Hosting, Express Microservices, Cloud Firestore, SMS Gateways, Credentials  
**Standard:** ISO/IEC 27031 Business Continuity & IT Disaster Recovery  

---

## 1. Incident Severity Tiers & Response SLAs

All operational disruptions affecting SecSchoolHub are categorized into four standardized severity tiers:

| Severity Level | Definition & Criteria | Target Response (MTTD) | Target Resolution (MTTR) | Notification Cadence |
|---|---|---|---|---|
| **P1 — Critical** | Complete service outage; portal inaccessible; database down; data corruption threat. | **< 15 minutes** | **< 2 hours** | Every 30 minutes to leadership |
| **P2 — Major** | Core feature impaired (e.g., Gradebook calculations failing, Bursar receipts blocked, SMS completely failed). | **< 30 minutes** | **< 4 hours** | Every 60 minutes |
| **P3 — Moderate** | Non-critical component down (e.g. AI book cover OCR offline; staff push reminders delayed; PDF rendering slow). | **< 2 hours** | **< 24 hours** | Daily update |
| **P4 — Low** | Minor cosmetic glitch, typo in report card template, or minor UI styling defect. | **< 24 hours** | Next sprint release | Standard ticket tracking |

```mermaid
graph TD
    Alert[Incident Detected] --> Triage{Assess Severity}
    Triage -->|P1: Outage| IncidentCommander[Activate Incident Commander]
    IncidentCommander --> Rollback[Execute One-Click Rollback]
    IncidentCommander --> Failover[Trigger Database / Gateway Failover]
    IncidentCommander --> Notify[Send Internal & Parent Status Updates]
    IncidentCommander --> RCA[Conduct Post-Mortem & RCA]
```

---

## 2. One-Click Firebase Hosting Rollback

If a faulty deployment or corrupted JavaScript bundle causes client crashes or blank screens in production, roll back immediately to the previous stable release.

### Method A: One-Click Rollback via Firebase Console (Fastest)
1. Navigate to the [Firebase Console](https://console.firebase.google.com/).
2. Select your project: `secschoolhub`.
3. In the left navigation, open **Build** -> **Hosting**.
4. Locate the **Release History** table.
5. Identify the last known stable deployment.
6. Click the three dots icon (`⋮`) on that release row and select **Rollback**.
7. Confirm the rollback. The previous release is restored across Google's global CDN edges in < 60 seconds.

### Method B: Rollback via Firebase CLI
From an authorized deployment terminal:
```bash
# List recent hosting releases
firebase hosting:releases:list

# Roll back to the immediately preceding version
firebase hosting:clone secschoolhub:live secschoolhub:live --version <STABLE_VERSION_ID>
```

### Method C: GitHub Actions CI/CD Rollback
If deploying via GitHub Actions (`firebase-hosting-merge.yml`):
```bash
# Revert the offending commit on main branch
git revert HEAD --no-edit
git push origin main
# The automated workflow builds and deploys the clean revert commit immediately
```

---

## 3. Database Failover & Restore Procedures

### 3.1 Cloud Firestore Disaster Recovery
Cloud Firestore provides 99.999% multi-region automatic replication. In the event of catastrophic logical data corruption (e.g., accidental batch deletion of student records):

1. **Lock Write Access:**
   Update `firestore.rules` temporarily to deny write operations to prevent further corrupted data:
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /{document=**} {
         allow read: if request.auth != null;
         allow write: if false; // Emergency maintenance lock
       }
     }
   }
   ```
   Deploy emergency rules immediately:
   ```bash
   firebase deploy --only firestore:rules
   ```

2. **Locate Latest Verified Snapshot:**
   Check `.data/backups/` or the remote S3/GCS bucket for the latest valid `.json.gz` snapshot and its `.meta.json` checksum.

3. **Verify Cryptographic SHA-256 Hash:**
   ```bash
   # Linux / macOS
   sha256sum .data/backups/secschoolhub-backup-2026-11-30.json.gz

   # Windows PowerShell
   Get-FileHash -Algorithm SHA256 .data/backups/secschoolhub-backup-2026-11-30.json.gz
   ```
   Ensure the hash matches the value recorded in `.meta.json`.

4. **Execute Restoration Script:**
   ```bash
   npx tsx server/restoreSnapshot.ts --file .data/backups/secschoolhub-backup-2026-11-30.json.gz
   ```

5. **Unlock Firestore Rules:**
   Re-deploy production `firestore.rules` and verify normal operations.

---

## 4. Communication Gateway & SMTP/SMS Failover

### 4.1 Africa's Talking to Twilio Failover
If the primary SMS provider (Africa's Talking) experiences a network outage or gateway timeout:

1. Update the environment variables in `.env` or Google Cloud Run Secrets:
   ```env
   # Comment out primary provider
   # AFRICASTALKING_API_KEY=""

   # Enable secondary fallback provider
   TWILIO_ACCOUNT_SID="AC_live_backup_sid"
   TWILIO_AUTH_TOKEN="backup_auth_token"
   TWILIO_FROM_NUMBER="+12055550199"
   ```
2. Restart the Node.js Express companion service:
   ```bash
   npm run start
   ```
3. The server automatically routes outgoing transactional SMS through Twilio.

### 4.2 SMTP Email Fallback
If SMS networks are unavailable, transactional parent notifications can fall back to Gmail / SendGrid SMTP:
```env
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="notifications@secschoolhub.mw"
SMTP_PASS="app_specific_app_password"
```

---

## 5. Secret & Credential Rotation Protocol

Secrets must be rotated immediately in the event of an employee departure, suspected credential exposure, or during mandatory annual audits.

### Rotation Checklist & Steps:
1. **Firebase Service Account Key:**
   - In Google Cloud Console -> IAM & Admin -> Service Accounts.
   - Generate a new JSON key for `secschoolhub-service-account`.
   - Update `FIREBASE_SERVICE_ACCOUNT_SECSCHOOLHUB` in GitHub Repository Secrets.
   - Delete the compromised key from Google Cloud Console.

2. **Gemini AI Studio API Key:**
   - Open Google AI Studio -> API Keys.
   - Revoke existing key and generate a fresh key.
   - Update `GEMINI_API_KEY` in Cloud Run environment secrets and local `.env`.

3. **SMS Gateway Credentials (Africa's Talking / Twilio):**
   - Regenerate API Key in Africa's Talking portal.
   - Update `AFRICASTALKING_API_KEY` on production server.

4. **VAPID Web Push Keys:**
   - Generate a new cryptographic VAPID pair:
     ```bash
     npx web-push generate-vapid-keys
     ```
   - Update `VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY` in environment configuration.

---

## 6. Root Cause Analysis (RCA) Post-Mortem Template

Following any P1 or P2 incident, an RCA document must be completed within 48 hours and shared with the school board and technical stakeholders.

```markdown
# Incident Post-Mortem & Root Cause Analysis (RCA)

## 1. Incident Overview
- **Incident ID:** INC-2026-XXXX
- **Severity Level:** P1 / P2
- **Title:** [Brief title describing the incident, e.g. "Fee Invoicing Service Degradation"]
- **Incident Commander:** [Name / Role]
- **Date & Time of Outage:** [YYYY-MM-DD HH:mm CAT]
- **Date & Time of Resolution:** [YYYY-MM-DD HH:mm CAT]
- **Total Downtime (MTTR):** [e.g. 42 minutes]

## 2. User & Business Impact
- Number of affected users / schools:
- Financial transactions interrupted (MWK):
- Were student records or PII compromised? (Yes / No)

## 3. Incident Timeline (All times in Central Africa Time - CAT)
- **HH:mm** — Automated monitoring alert triggered / first user report received.
- **HH:mm** — Incident triaged as Severity P1.
- **HH:mm** — Root cause identified in commit xyz / upstream network timeout.
- **HH:mm** — One-click rollback executed / failover credentials swapped.
- **HH:mm** — Service restored and verified via health check probes.

## 4. Root Cause
- Detailed technical explanation of what caused the failure.

## 5. Contributing Factors
- Why did existing test cases not catch this before deployment?
- Were monitoring alerts sufficiently fast?

## 6. Corrective & Preventative Action Items
| Action Item | Owner | Target Due Date | Status |
|---|---|---|---|
| Add regression test in `tests/` | Lead QA | YYYY-MM-DD | OPEN |
| Add automated canary check in CI/CD | DevOps | YYYY-MM-DD | OPEN |
| Update operational runbook | Tech Lead | YYYY-MM-DD | DONE |
```

---

*SecSchoolHub Disaster Recovery & Rollback Runbook — Version 1.0.0*
