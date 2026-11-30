# SecSchoolHub

> **Modern, offline-capable secondary school management system & student portal tailored for secondary education in Malawi (Forms 1–4, JCE & MSCE grading).**  
> *Developed and powered by **Indelible Technologies**.*

---

## Overview

**SecSchoolHub** is an all-in-one institutional management platform designed to streamline administrative, academic, financial, and library operations in secondary schools. Engineered with an offline-first mindset, SecSchoolHub works reliably in low-bandwidth environments while leveraging modern cloud capabilities, Firebase backend infrastructure, and Google Gemini AI.

---

## Key Modules & Features

### 🎓 1. Student Information System (SIS)
- **Class-Level Roster (Forms 1–4)**: Manage classes across academic terms, student profiles, admission numbers, national IDs, and guardian details.
- **Bulk CSV Ingestion & Export**: Import entire school rosters from CSV spreadsheets with column mapping and schema validation.
- **Integrated Portrait Capture**: Capture and compress webcam/mobile camera student photos with strict bounding (`base64` image formatting).

### 📊 2. Academic Grading & JCE / MSCE Gradebook
- **Malawian Secondary Grading Standard**: Built-in support for Continuous Assessment (CA1: 20%, CA2: 20%) and End-of-Term Examination (60%), calculating aggregate points (1–9 scale: Distinction, Credit, Pass, Fail).
- **Automated Class Rankings & Analytics**: Instant calculation of subject ranks, class positions, pass rates, and CA score drop warnings.
- **Visual Analytics**: Interactive performance trend charts powered by Recharts and D3 tracking student performance across terms.
- **PDF Report Card Export**: Generate printable, branded student report cards and executive Board of Governors academic summaries (`jsPDF` + `autoTable`).

### 💰 3. Fees & Bursar Management
- **Malawi Kwacha (MWK) Billing**: Term tuition, boarding fees, PTA levies, and development fund invoicing.
- **Payment Receipts & Ledger**: Track partial payments, full settlements, and outstanding student arrears with immutable payment receipts.
- **Automated Payment Proofs & Receipts**: Instant PDF receipt generation and balance statement exports.

### 📱 4. Parent SMS Gateway & Alerts
- **Dual Gateway Support**: Native integration with **Africa's Talking** (optimized for Malawi `+265` networks) and **Twilio**, with a fallback **Sandbox Preview** mode.
- **Automated Notifications**: Fee invoice creation alerts, payment receipts, fee balance reminders, and emergency student notices.
- **Bulk SMS Broadcasts**: Filter recipients by class/form and broadcast messages to parents and guardians.

### 📅 5. Attendance Register & Heatmaps
- **Daily Roll Call**: Fast digital attendance marking (Present, Absent, Excused, Late).
- **Attendance Heatmaps**: Visual attendance heatmaps per student and per class to detect chronic absenteeism early.

### 📚 6. Smart Library & Digital Reader
- **AI-Powered Book Ingestion**: Point a camera at a book cover to automatically extract title, author, and description using Google Gemini Vision (`@google/genai`).
- **Barcode & QR Circulation**: Scan ISBN barcodes or QR codes with camera to issue book loans and record returns.
- **Built-In Digital Library Reader**: Native viewer for digital books, past exam papers, and syllabus documents (PDF via `pdfjs-dist` and Word documents via `mammoth`).

### ⏱️ 7. Staff Timebook & Geofenced Attendance
- **GPS Geofenced Clock-In / Out**: Ensure staff are on school premises when signing into the digital timebook.
- **Web Push Notifications**: Browser push notifications (VAPID) alerting staff to clock in, submit marks, or attend briefings.
- **Admin Timebook Dashboard**: Track punctuality, daily staff presence, and generate attendance logs.

### 🔒 8. Student & Parent Self-Service Portal
- **Registration Code & PIN Authentication**: Students log in securely using their school registration code and admission number or PIN.
- **Offline Cache**: Portals cache results and announcements locally in the browser so students can access their academic records without an active internet connection.

---

## Security & Access Control (RBAC)

SecSchoolHub enforces strict multi-tenant Role-Based Access Control verified through declarative **Firestore Security Rules**:

| Role | Students & Profile | Academic Marks | Fees & Billing | SMS Gateway | Library | Timebook & Staff | Backups |
|:-----|:-------------------|:---------------|:---------------|:------------|:--------|:-----------------|:--------|
| **School Owner / Head Teacher** | Full Access | Full Access | Full Access | Full Access | Full Access | Full Access | Full Access |
| **Deputy Head** | Read / Write | Read / Write | Read Only | View Logs | Read / Write | Read / Write | No Access |
| **Form Master / Teacher** | Read Only | Read / Write | No Access | No Access | Read Only | Clock In / Out | No Access |
| **School Bursar** | Read Only | No Access | Full Access | Full Access | No Access | Clock In / Out | No Access |
| **Librarian** | Read Only | No Access | No Access | No Access | Full Access | Clock In / Out | No Access |
| **Student** | Own Portal (Read) | Own Marks (Read) | Own Balance | No Access | Catalog / Digital | No Access | No Access |

---

## Tech Stack

- **Frontend**: [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Vite](https://vitejs.dev/), [Tailwind CSS v4](https://tailwindcss.com/)
- **Icons & Motion**: [Lucide React](https://lucide.dev/), [Motion](https://motion.dev/)
- **Charts & Data Viz**: [Recharts](https://recharts.org/), [D3](https://d3js.org/)
- **Documents & Scanning**: [jsPDF](https://github.com/parallax/jsPDF), [pdfjs-dist](https://mozilla.github.io/pdf.js/), [mammoth](https://github.com/mwilliamson/mammoth.js), [ZXing](https://github.com/zxing-js/library), [QRCode](https://github.com/soldair/node-qrcode)
- **Backend & APIs**: [Node.js](https://nodejs.org/), [Express](https://expressjs.com/), [tsx](https://github.com/privatenumber/tsx), [Google Gemini API](https://ai.google.dev/) (`@google/genai`), [web-push](https://github.com/web-push-libs/web-push)
- **Database & Cloud**: [Firebase](https://firebase.google.com/) (Authentication, Cloud Firestore, Cloud Storage, Security Rules)
- **PWA**: [vite-plugin-pwa](https://vite-pwa-org.netlify.app/) for offline service workers and installability

---

## Getting Started

### Prerequisites

- **Node.js** (v20+ recommended)
- **npm** or **bun**
- A **Firebase Project** with Authentication, Cloud Firestore, and Cloud Storage enabled.

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/Indelible-cpu/SecSchoolHub-.git
cd SecSchoolHub-
npm install
```

### 2. Environment Configuration

Copy `.env.example` to `.env` and supply the required values:

```bash
cp .env.example .env
```

Key environment variables:

```ini
# Google Gemini API (for AI book cover OCR & assistant)
GEMINI_API_KEY="your-gemini-api-key"

# Application URL
APP_URL="http://localhost:3000"

# SMS Gateway (Optional: Africa's Talking or Twilio; defaults to Sandbox mode)
AFRICASTALKING_USERNAME="your-username"
AFRICASTALKING_API_KEY="your-api-key"
AFRICASTALKING_SENDER_ID="SECSCHOOL"

# Web Push Notification VAPID Keys (for Staff Timebook alerts)
VAPID_PUBLIC_KEY=""
VAPID_PRIVATE_KEY=""
VAPID_SUBJECT="mailto:admin@secschoolhub.local"

# External Backup Bucket (Optional: S3 or GCS XML HMAC endpoint)
BACKUP_BUCKET_NAME=""
BACKUP_BUCKET_ENDPOINT=""
BACKUP_BUCKET_REGION="eu-west-2"
BACKUP_ACCESS_KEY_ID=""
BACKUP_SECRET_ACCESS_KEY=""
```

### 3. Run Development Server

```bash
# Starts both the backend Express API and Vite frontend
npm run dev
```

Visit `http://localhost:3000` in your browser.

### 4. Build for Production

```bash
# Type check and build Vite frontend assets
npm run build

# Start production server
npm start
```

### 5. Run Test Suite

```bash
npm test
```

---

## Project Structure

```text
SecSchoolHub/
├── docs/                   # System specifications, manuals, and architecture guides
│   ├── SRS.md              # Software Requirements Specification (IEEE 830)
│   ├── USER_MANUAL.md      # Comprehensive user manual for all school roles
│   ├── ARCHITECTURE.md     # System architecture and technical design
│   ├── API_DOCUMENTATION.md# Backend REST API reference
│   ├── DEPLOYMENT_GUIDE.md # Production deployment and operations guide
│   └── SECURITY.md         # Enterprise security policy, STRIDE threat model & RBAC
├── public/                 # Static assets, PWA manifest, and icons
├── server/                 # Express backend services
│   ├── backupBucket.ts     # S3/GCS encrypted snapshot backup service
│   ├── firebaseAuth.ts     # Server-side Firebase ID token verification
│   ├── libraryScanner.ts   # ISBN lookup & Gemini AI cover extraction
│   └── timebookEngine.ts   # Geofenced timebook & Web Push dispatch
├── src/
│   ├── components/school/  # Main school modules (Gradebook, Bursar, SIS, Library, etc.)
│   ├── hooks/              # Custom React hooks (auth, offline state, notifications)
│   ├── school/             # School domain logic, grading calculations, MWK formatting
│   ├── types/              # TypeScript interfaces and data contracts
│   ├── utils/              # Export utilities (PDF report cards, CSV parsers, QR helpers)
│   ├── App.tsx             # Main application orchestrator & router
│   └── main.tsx            # Application entry point
├── tests/                  # Unit and integration tests (tsx --test)
├── firestore.rules         # Enterprise RBAC security rules for Firestore
├── storage.rules           # Secure storage rules for documents and student photos
├── security_spec.md        # Formal security invariants & "Dirty Dozen" audit spec
├── server.ts               # Primary backend Express server
└── vite.config.ts          # Vite configuration with PWA & Tailwind plugins
```

---

## 📖 Complete Documentation Index

SecSchoolHub is fully documented across enterprise specifications, operations handbooks, architectural blueprints, and quality assurance plans:

| Document | Location | Purpose & Scope |
|:---|:---|:---|
| **Requirements Specification** | [`docs/SRS.md`](./docs/SRS.md) | ISO/IEC/IEEE 29148 & IEEE 830 specification: functional requirements, user personas, data dictionary, Mermaid sequence flows, and Traceability Matrix (RTM). |
| **Staff & Admin Operations** | [`docs/ADMIN_GUIDE.md`](./docs/ADMIN_GUIDE.md) | Operations handbook for internal staff: logging into `/admin`, managing inbound client leads, subscriber growth monitoring, and dispatching BCC newsletter broadcasts. |
| **QA & Testing Plan** | [`docs/TESTING.md`](./docs/TESTING.md) | 10 end-to-end test cases: navigation drawer, theme persistence, form validation, anti-bot honeypot tests, admin authentication, static export builds, and Lighthouse audit targets. |
| **Database Operations** | [`docs/DATABASE.md`](./docs/DATABASE.md) | Cloud Firestore & PostgreSQL architecture: connection pooling (`POSTGRES_URL` vs `DIRECT_URL`), Prisma ORM models, migration workflows, Prisma Studio, and backup/restore (`pg_dump`/`pg_restore`) runbook. |
| **Disaster Recovery & Rollbacks** | [`docs/DISASTER_RECOVERY.md`](./docs/DISASTER_RECOVERY.md) | Outage severity tiers (P1–P4), one-click Firebase Hosting release rollback, database failover procedures, SMTP recovery, secret rotation, and RCA templates. |
| **System Architecture** | [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) | Technical blueprint: component hierarchy, static export (`output: 'export'`), React 19 / Tailwind CSS v4 design layer, and email subsystem. |
| **Production Deployment** | [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md) | Step-by-step operations guide: Firebase Hosting CDN, GitHub Actions CI/CD automation (`firebase-hosting-merge.yml`), secret configuration, and Vercel mirror. |
| **API Specification** | [`docs/API.md`](./docs/API.md) | Endpoint reference (`/api/contact`, `/api/newsletter`, `/api/admin/*`, `/api/timebook/*`, `/api/sms/*`), Bearer token security, JSON schemas, status codes, and curl examples. |
| **Codebase Structure** | [`docs/PROJECT_STRUCTURE.md`](./docs/PROJECT_STRUCTURE.md) | Guided filesystem walkthrough of every directory and file across `src/`, `server/`, `tests/`, `docs/`, and configuration files. |
| **Contributing Guide** | [`docs/CONTRIBUTING.md`](./docs/CONTRIBUTING.md) | Developer guidelines: Git branching strategy (`main`, `feature/*`), Conventional Commits, code standards, and PR review workflow. |
| **Security Policy** | [`docs/SECURITY.md`](./docs/SECURITY.md) | Private vulnerability disclosure policy, credential hygiene, parameterized query enforcement, and bot protection. |
| **Project Overview** | [`README.md`](./README.md) | Primary repository gateway with live deployment links, product showcase, quickstart commands, scripts, and documentation index. |
| **Environment Template** | [`.env.example`](./.env.example) | Safe template for PostgreSQL, Gmail SMTP, SMS gateways, and admin configuration variables. |
| **Changelog** | [`CHANGELOG.md`](./CHANGELOG.md) | Version history tracking updates under the Keep a Changelog standard. |
| **License** | [`LICENSE`](./LICENSE) | Open source license terms. |
| **End-to-End User Manual** | [`docs/USER_MANUAL.md`](./docs/USER_MANUAL.md) | Comprehensive operational manual for Teachers, Bursars, Librarians, and Students. |

---

## License & Copyright

&copy; 2026 **SecSchoolHub**. All rights reserved.  
Distributed under the terms of the [LICENSE](./LICENSE). Powered by **Indelible Technologies**.
