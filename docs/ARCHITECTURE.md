# System Architecture & Technical Design
## SecSchoolHub — Secondary School Management System

**Document Version:** 1.1.0  
**Author:** Indelible Technologies  
**Date:** 2026-11-30  
**Standard:** IEEE 42010 Architecture Description  

---

## 1. Architectural Overview

SecSchoolHub is built on a **modern hybrid architecture** combining a high-performance **Single Page Application (SPA) / Progressive Web App (PWA)** on the frontend with a serverless cloud database (**Google Firebase / Cloud Firestore**) and a lightweight **Node.js/Express companion microservice**.

```mermaid
flowchart TD
    subgraph Client [Browser / Mobile Device]
        UI[React 19 SPA + Tailwind CSS v4]
        SW[PWA Service Worker]
        Cache[(Browser LocalStorage & IndexedDB)]
        UI <--> SW
        UI <--> Cache
    end

    subgraph FirebaseCloud [Firebase Cloud Services]
        Auth[Firebase Authentication]
        Firestore[(Cloud Firestore NoSQL)]
        Storage[Cloud Storage]
        Rules[Firestore Security Rules]
    end

    subgraph NodeBackend [Node.js Express Server]
        API[Express REST API]
        GeminiService[Google Gemini AI Vision]
        SMSService[SMS Engine: Africa's Talking / Twilio]
        TimebookService[Timebook GPS & VAPID Push Engine]
        BackupService[Encrypted Vault & Cloud Bucket Sync]
    end

    subgraph ExternalServices [Third-Party Gateways]
        GeminiCloud[Google AI Studio API]
        AfricasTalking[Africa's Talking Gateway]
        TwilioGateway[Twilio SMS Gateway]
        S3Bucket[(S3 / GCS Cloud Backup Bucket)]
        SMTPEmail[SMTP Relay Service]
    end

    UI -->|Direct SDK & Real-time Listeners| Firestore
    UI -->|Authentication Tokens| Auth
    Firestore --- Rules
    UI -->|Photo & Document Uploads| Storage

    UI -->|Secure REST Calls| API
    API -->|Verify Bearer JWT| Auth
    API --> GeminiService --> GeminiCloud
    API --> SMSService --> AfricasTalking
    API --> SMSService --> TwilioGateway
    API --> BackupService --> S3Bucket
    API --> SMTPEmail
```

---

## 2. Technology Stack & Design Decisions

| Tier | Technology | Rationale |
|:-----|:-----------|:----------|
| **UI Framework** | React 19 + TypeScript | Declarative UI, latest React 19 compiler optimizations, strict type safety, zero runtime type errors. |
| **Styling & Theme** | Tailwind CSS v4 | Ultra-fast CSS compilation via `@tailwindcss/vite`, native CSS variables, unified dark/light theme tokens. |
| **Build & Tooling** | Vite 8 / Static Export (`output: 'export'`) | Sub-second HMR, instant zero-bundle overhead, and static export CDN deployment readiness. |
| **Data Visualization** | Recharts + D3 | High-fidelity interactive trend lines, performance curves, and attendance heatmaps. |
| **Document Engine** | jsPDF + jspdf-autotable | Client-side PDF rendering of student report cards and board summaries without backend overhead. |
| **Document Parsers** | pdfjs-dist + mammoth | In-browser digital reader supporting PDF documents and Microsoft Word `.docx` materials. |
| **Computer Vision** | ZXing + jsQR + Gemini AI | Browser camera QR/barcode decoding combined with multimodal AI for book cover OCR. |
| **Primary Database** | Cloud Firestore | Real-time multi-tenant document store with offline IndexedDB persistence. |
| **Backend Runtime** | Node.js + Express (`server.ts`) | Fast, lightweight server handling hardware geofencing, AI proxy, SMS delivery, and backup sync. |

---

## 3. Component Hierarchy & Module Structure

The client application follows a modular, component-driven hierarchy structured as follows:

```mermaid
graph TD
    App[App.tsx - Application Root & Auth Provider]
    App --> Shell[App Shell: Header, Responsive Nav Drawer, Theme Provider]
    
    Shell --> Dashboard[Dashboard.tsx - Analytics, KPIs & Charts]
    Shell --> StudentMgr[StudentManager.tsx - Admissions, Photo Capture, CSV Import]
    Shell --> Gradebook[Gradebook.tsx - CA1, CA2, Exams, MANEB Grading & Rankings]
    Shell --> FeesMgr[BursarManager.tsx - Invoicing, Receipts, Debtors & Ledger]
    Shell --> AttMgr[AttendanceManager.tsx - Daily Roll Call & Heatmap Visualizer]
    Shell --> LibMgr[LibraryManager.tsx - Book Catalog, AI OCR & QR Circulation]
    Shell --> TimebookMgr[StaffTimebook.tsx - GPS Geofenced Clock-in & Push Reminders]
    Shell --> Portal[StudentPortal.tsx - Student/Parent Read-Only Results & Fee Balance]
    Shell --> BackupMgr[BackupManager.tsx - Snapshot Generation, Hash Verify & S3 Sync]
    
    StudentMgr --> PhotoHelper[StudentPhotoHelper: Webcam / File Compression]
    Gradebook --> ReportCardModal[ReportCardTemplates: Single-Page PDF Generator]
    Gradebook --> BoGModal[BoardPdfExport: BoG Academic Summary]
    FeesMgr --> ReceiptModal[ReceiptDialog: Instant Payment Receipt & SMS Trigger]
    AttMgr --> Heatmap[AttendanceHeatmap: Month-by-Month Calendar Grid]
    LibMgr --> Scanner[CirculationScanner: Camera Barcode & ISBN Decoder]
    LibMgr --> Reader[DocViewer: Embedded PDF & DOCX Reader]
```

---

## 4. Design Layer: React 19 & Tailwind CSS v4

SecSchoolHub is built on Tailwind CSS v4, which removes legacy configuration overhead and embraces standard CSS custom properties:

### 4.1 Design Tokens & Color Palette
- **Primary / Brand:** Slate & Indigo theme (`#4f46e5` / `#3730a3`).
- **Success:** Emerald Green (`#059669` / `#10b981`) for verified GPS check-ins, distinctions, and paid invoices.
- **Warning:** Amber / Yellow (`#d97706` / `#f59e0b`) for pending balances and partial CA marks.
- **Critical / Danger:** Rose / Crimson (`#e11d48` / `#f43f5e`) for arrears alerts, chronic absentees, and off-premise GPS flags.
- **Neutral / Canvas:** Clean GitHub-inspired grayscale with dedicated Dark Mode color variables (`--bg-surface`, `--text-primary`, `--border-subtle`).

### 4.2 Static Export Compatibility
The application is architected to compile into a pure static distribution (`dist/` via Vite or Next.js static export `output: 'export'`). Because data interactions with Firebase Auth, Cloud Firestore, and Cloud Storage run client-side, the entire frontend can be served from any global edge CDN (Firebase Hosting, Cloudflare Pages, Vercel, or AWS CloudFront) with zero server-side rendering latency.

---

## 5. Communication Subsystem: SMS & Email

SecSchoolHub incorporates a dedicated communications engine to keep guardians informed:

### 5.1 SMS Subsystem (Africa's Talking & Twilio)
- **Primary Gateway:** Africa's Talking REST API (tailored for direct connections to Malawian telcos: Airtel Malawi `+265 9x` and TNM `+265 8x`).
- **Secondary Fallback:** Twilio Messaging API.
- **Sandbox Preview:** In development and staging, SMS messages are intercepted and printed to console / preview dialogs without incurring telecom charges.
- **Merge Tags:** Dynamic interpolation of `{studentName}`, `{formLevel}`, `{balance}`, and `{term}`.

### 5.2 Email Broadcast Subsystem (BCC Privacy)
- When schools dispatch email newsletters or circulars, the backend enforces **Blind Carbon Copy (BCC)** delivery to protect parent privacy and comply with data protection regulations.
- Integrates with standard SMTP relays (Gmail SMTP, SendGrid, Amazon SES) using TLS encryption on port 587.

---

## 6. Multi-Tenant Database Architecture

SecSchoolHub enforces strict, isolated multi-tenancy. Every institution's data resides beneath an immutable, root-level school document partitioned by a unique `schoolId`.

### 6.1 Firestore Collection Hierarchy
```text
/schools/{schoolId}                          <-- School Profile (name, crest, centerNo, ownerId)
    ├── /students/{studentId}                <-- Student demographics, admission number, photo
    ├── /teachers/{teacherId}                <-- Staff directory, national ID, assigned subjects
    ├── /assessments/{assessmentId}          <-- Term Continuous Assessments (CA1, CA2) & Exam scores
    ├── /feeInvoices/{invoiceId}             <-- Term fee bills (amount, totalPaid, status)
    ├── /feePayments/{paymentId}             <-- Immutable payment receipts linked to invoice
    ├── /attendance/{dateKey}                <-- Daily roll call records per stream
    ├── /libraryBooks/{bookId}               <-- Physical and digital library catalog
    ├── /libraryLoans/{loanId}               <-- Active book borrowing records and returns
    ├── /timebookEntries/{entryId}           <-- Daily staff clock-in/out timestamps and GPS
    ├── /timebookConfig                      <-- Geofence center coordinates, radius, shift hours
    ├── /backupSettings                      <-- Automated snapshot policies
    └── /backupLogs/{logId}                  <-- Timestamped cryptographic backup hashes

/studentPortals/{registrationCode}           <-- Student portal auth records (admissionNo, PIN)
/users/{uid}                                 <-- User profile metadata and display preferences
```

### 6.2 Relational Integrity & Atomicity
- **Atomic Fee Payments**: When a fee payment is recorded in `/schools/{schoolId}/feePayments/{paymentId}`, the payment transaction executes atomically alongside an increment of `/schools/{schoolId}/feeInvoices/{invoiceId}.totalPaid`. Firestore security rules enforce `getAfter()` validation to prevent unlinked or dangling payments.
- **Foreign Key Existence Checks**: Assessments, fee invoices, and attendance records validate the target student's existence in `/schools/{schoolId}/students/{studentId}` before write confirmation.

---

## 7. Security Model & Role-Based Access Control (RBAC)

Security is enforced at the database kernel level through **declarative Firestore Security Rules** (`firestore.rules`) and server-side JWT verification:

```mermaid
graph TD
    Request[Incoming Firestore Read/Write Request] --> AuthCheck{Is Request Authenticated & Email Verified?}
    AuthCheck -- No --> Deny[PERMISSION_DENIED]
    AuthCheck -- Yes --> OwnerCheck{Is Caller School Owner?}
    OwnerCheck -- Yes --> AllowAll[Full Read / Write Permitted]
    OwnerCheck -- No --> StaffRole{Lookup Role in /schools/schoolId/teachers}
    
    StaffRole -- Deputy Head --> DepPerms[Read/Write Students, Marks, Attendance; Read Only Fees]
    StaffRole -- Teacher --> TeachPerms[Read Students; Read/Write Assigned Marks & Attendance]
    StaffRole -- Bursar --> BurPerms[Read Students; Full Read/Write Fee Invoices, Payments & SMS]
    StaffRole -- Librarian --> LibPerms[Read Students; Full Read/Write Library Catalog & Loans]
    StaffRole -- None / Student --> StuCheck{Is Caller Verified Student?}
    StuCheck -- Yes --> StuPerms[Strict Read-Only to Own Assessments & Own Portal]
    StuCheck -- No --> Deny
```

### Security Invariants
1. **Immutable Ownership**: The `ownerId` and `createdAt` timestamps cannot be modified once set.
2. **Payload Size Defense**: String fields enforce strict character limits (`.size() <= MAX`), numbers enforce bounds (e.g., `formLevel in [1,2,3,4]`, `ca1Score <= 20`, `examScore <= 60`), and base64 images cannot exceed 160 KB.
3. **Ghost Field Rejection**: Every write request enforces strict key whitelisting (`keys().hasAll(...) && keys().hasOnly(...)`) preventing injection of unauthorized attributes.

---

## 8. Offline & Synchronization Architecture

To guarantee uninterrupted operations during power and internet outages:
1. **Service Worker Caching**: All static web assets (HTML, JavaScript bundles, CSS, fonts, SVG icons) are precached locally on the user's device via `vite-plugin-pwa`.
2. **Client-Side State Persistence**:
   - Student session credentials and portal data are stored in encrypted `localStorage`.
   - Report cards and fee receipts previously viewed by a student or teacher remain fully accessible in offline mode.
3. **Graceful Degradation**: If an external API is unreachable (e.g., live SMS gateway or cloud bucket), the backend gracefully routes requests into local sandbox / local vault queues.

---

## 9. AI Vision & Multimodal Integration

For book cataloging, SecSchoolHub integrates the **Google Gemini API** (`@google/genai`):
1. The user captures a book cover via their camera.
2. The client transmits the base64-encoded image to the Express endpoint `POST /api/library/scan-cover`.
3. The server authenticates the caller via Firebase Auth and streams the image to `gemini-2.5-flash` with structured system instructions:
   ```json
   {
     "title": "Extracted Book Title",
     "author": "Author Name",
     "category": "Academic Subject",
     "isbn": "ISBN-13 (if visible)",
     "description": "Short educational summary"
   }
   ```
4. The parsed JSON payload returns to the client in < 1.2 seconds, automatically populating the catalog form.

---

## 10. Geofenced Staff Timebook Architecture

Staff attendance uses the **Haversine Geodetic Formula**:

$$\text{distance} = 2R \cdot \arcsin\left(\sqrt{\sin^2\left(\frac{\Delta \text{lat}}{2}\right) + \cos(\text{lat}_1)\cos(\text{lat}_2)\sin^2\left(\frac{\Delta \text{lon}}{2}\right)}\right)$$

- When staff click **Clock In**, their browser retrieves high-accuracy GPS coordinates via `navigator.geolocation.getCurrentPosition`.
- Coordinates are compared against the school's configured campus center coordinates.
- If the calculated distance is less than or equal to the configured tolerance radius (e.g., $150\text{ meters}$), clock-in is validated; otherwise, the attempt is rejected with an off-campus warning.
- The server periodically triggers **Web Push (VAPID)** background tasks to notify staff of upcoming shift deadlines.

---

## 11. Backup & Disaster Recovery Architecture

```mermaid
sequenceDiagram
    participant Admin as School Administrator
    participant Express as Express Backup Engine
    participant Firestore as Cloud Firestore
    participant Storage as Cloud Storage / S3 Bucket

    Admin->>Express: POST /api/backup/snapshot
    Express->>Express: Verify Owner JWT & Permissions
    Express->>Firestore: Fetch all subcollections for schoolId
    Firestore-->>Express: JSON document records
    Express->>Express: Serialize, compress & compute SHA-256
    Express->>Storage: Stream encrypted archive to secure bucket
    Storage-->>Express: Storage confirmation
    Express->>Firestore: Write audit log to /backupLogs
    Express-->>Admin: Backup Success (Download link & Checksum)
```

- Backups are stored in isolated paths: `/{BACKUP_BUCKET_PREFIX}/{schoolId}/{timestamp}_{checksum}.json.gz`.
- Recovery validation tests execute on every backup snapshot to guarantee zero data corruption.

---

*SecSchoolHub Architecture Document — Indelible Technologies*
