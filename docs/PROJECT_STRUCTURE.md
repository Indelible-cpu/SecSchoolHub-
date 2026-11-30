# Codebase & Project Structure
## SecSchoolHub — Guided Filesystem Architecture & Directory Walkthrough

**Document Version:** 1.0.0  
**Date:** 2026-11-30  
**Repository Root:** `SecSchoolHub/`  

---

## 1. Directory Tree Overview

```text
SecSchoolHub/
├── .github/
│   └── workflows/
│       └── firebase-hosting-merge.yml      # Automated GitHub Actions CI/CD to Firebase Hosting
├── dev-dist/                               # Local service worker build artifacts
├── docs/                                   # Institutional and technical documentation suite
│   ├── ADMIN_GUIDE.md                      # Staff and admin operational manual
│   ├── API.md                              # Backend REST API specification & curl examples
│   ├── ARCHITECTURE.md                     # System architecture & technical blueprint
│   ├── CONTRIBUTING.md                     # Development workflows, git conventions & standards
│   ├── DATABASE.md                         # Firestore & PostgreSQL schemas, pooling & backups
│   ├── DEPLOYMENT.md                       # Production deployment, CDN & Cloud Run setup
│   ├── DISASTER_RECOVERY.md                # Incident response, P1-P4 tiers, rollbacks & RCA
│   ├── PROJECT_STRUCTURE.md                # Filesystem walkthrough (this document)
│   ├── SECURITY.md                         # Security policies, RBAC, input sanitization & disclosure
│   ├── SRS.md                              # Software Requirements Specification (IEEE 830)
│   ├── TESTING.md                          # QA plan, 10 E2E test cases & Lighthouse audit
│   └── USER_MANUAL.md                      # End-user training manual for teachers and bursars
├── public/                                 # Static assets served at root
│   ├── icon.svg                            # Vector school crest and portal emblem
│   ├── pwa-192x192.png                     # PWA 192px home screen icon
│   ├── pwa-512x512.png                     # PWA 512px splash screen icon
│   ├── pwa-maskable-512x512.png            # Android adaptive maskable icon
│   ├── push-sw.js                          # Background Web Push service worker listener
│   └── sw.js                               # Offline asset precache service worker
├── server/                                 # Companion Express microservices & background engines
│   ├── backupBucket.ts                     # S3/GCS XML HMAC snapshot upload & bucket sync
│   ├── firebaseAuth.ts                     # Middleware: Firebase ID token verification & JWT checks
│   ├── libraryScanner.ts                   # Google Gemini Vision book cover OCR parser
│   └── timebookEngine.ts                   # Haversine geofence calculation & VAPID push engine
├── src/                                    # Frontend React 19 Single Page Application
│   ├── components/                         # Shared UI components
│   │   ├── AttendanceHeatmap.tsx           # D3-powered monthly attendance calendar visualizer
│   │   └── DocViewer.tsx                   # In-browser PDF (pdfjs) and Word DOCX (mammoth) viewer
│   ├── hooks/                              # Custom React lifecycle hooks
│   │   └── useOnlineStatus.ts              # Network connectivity & offline listener hook
│   ├── school/                             # Core school operational modules
│   │   ├── AttendanceAnalytics.tsx         # Absenteeism trends and monthly attendance metrics
│   │   ├── AttendanceManager.tsx           # Rapid daily roll call interface for teachers
│   │   ├── BackupManager.tsx               # On-demand snapshot creation, hash audit & restore
│   │   ├── BursarManager.tsx               # Term fee invoicing, debt ledger & reconciliation
│   │   ├── CirculationScanner.tsx          # Camera barcode/QR checkout and book returns
│   │   ├── Gradebook.tsx                   # CA1, CA2, Terminal Exam entry & rank calculation
│   │   ├── LibraryManager.tsx              # Book cataloging with AI cover OCR & inventory
│   │   ├── NominalRoll.tsx                 # Printable student registers & ID badge cards
│   │   ├── PortalDashboard.tsx             # Student/parent terminal grades & fee balance view
│   │   ├── ReceiptDialog.tsx               # Instant payment receipt modal & SMS dispatch
│   │   ├── StaffTimebook.tsx               # Geofenced clock-in/out & punctuality records
│   │   ├── StudentManager.tsx              # Student admissions, profile photos & CSV import
│   │   ├── StudentPortal.tsx               # Student self-service login (RegCode & PIN)
│   │   └── TimebookAnalytics.tsx           # Monthly staff arrival reports for payroll
│   ├── types/                              # TypeScript domain interfaces
│   │   └── index.ts                        # Student, Grade, Invoice, Book, Timebook models
│   ├── utils/                              # Pure mathematical and processing utilities
│   │   ├── backupUtils.ts                  # Snapshot serialization, gzip & SHA-256 verification
│   │   ├── boardPdfExport.ts               # Executive Board of Governors (BoG) PDF generator
│   │   ├── bulkSmsUtils.ts                 # Phone sanitization (+265) & template tag replacer
│   │   ├── rankingUtils.ts                 # Class ranking algorithms and percentile computation
│   │   ├── reportCardTemplates.ts          # Official single-page PDF report card renderer
│   │   ├── studentCsvImport.ts             # CSV parser, column normalizer & validator
│   │   ├── studentPhotoHelper.ts           # Canvas compressor: WebP <= 160 KB
│   │   ├── studentPortalUtils.ts           # Student PIN hashing and offline cache hydration
│   │   └── termPerformanceUtils.ts         # MANEB 1-9 points scale & MSCE Best 6 aggregate
│   ├── App.tsx                             # Application root, auth state & tab navigation shell
│   ├── firebase.ts                         # Client Firebase SDK initialization
│   ├── index.css                           # Global styles & Tailwind CSS v4 directives
│   ├── main.tsx                            # React DOM mounting entry point
│   └── types.ts                            # Global UI state types
├── tests/                                  # Comprehensive automated test suites (Node tsx runner)
│   ├── attendanceHeatmap.test.ts           # Matrix binning and attendance percentage tests
│   ├── backupUtils.test.ts                 # Snapshot integrity, compression & hash tests
│   ├── boardPdfExport.test.ts              # Executive summary table calculations
│   ├── bulkSmsUtils.test.ts                # Malawian phone regex (+265) & chunking tests
│   ├── libraryCirculationScanner.test.ts   # Loan limits and barcode scanner string tests
│   ├── libraryScanner.test.ts              # AI OCR JSON payload extraction tests
│   ├── registerAndRanking.test.ts          # Form rank sorting, ties & percentiles
│   ├── reportCardTemplates.test.ts         # PDF generation data contract tests
│   ├── studentCsvImport.test.ts            # CSV header mapping & missing field validation
│   ├── studentDashboardRemarks.test.ts     # Dynamic academic encouragement remarks
│   ├── studentPhotoHelper.test.ts          # Photo compression and size bound enforcement
│   ├── studentPortalUtils.test.ts          # PIN verification & offline cache hydration
│   ├── termPerformanceUtils.test.ts        # MANEB 1-9 points and MSCE 6-subject calculation
│   └── timebook.test.ts                    # Haversine distance geofencing verification
├── .env.example                            # Safe template for secrets and configuration
├── .firebaserc                             # Firebase CLI project binding
├── .gitignore                              # Git ignore rules for node_modules, dist & secrets
├── bun.lock                                # Bun lockfile
├── eslint.config.js                        # ESLint configuration
├── firebase.json                           # Firebase Hosting, Firestore & Storage rules mapping
├── firestore.rules                         # Production Firestore declarative security rules
├── index.html                              # Single Page Application HTML root
├── package.json                            # Node.js dependencies, scripts & metadata
├── README.md                               # Primary repository gateway and documentation hub
├── server.ts                               # Node.js Express companion API server
├── storage.rules                           # Firebase Cloud Storage security rules
├── tsconfig.json                           # TypeScript compiler configuration
└── vite.config.ts                          # Vite 8 bundler, PWA plugin & Tailwind configuration
```

---

## 2. Walkthrough by Functional Layer

### 2.1 The Application Shell (`src/App.tsx`, `src/main.tsx`)
- `src/main.tsx`: Boots React 19 into the `#root` container.
- `src/App.tsx`: Manages high-level authentication state (`onAuthStateChanged`), loads user roles from Firestore, renders the header navigation bar, theme toggle, and dynamically mounts active school operational tabs.

### 2.2 Operational Modules (`src/school/`)
Each file in `src/school/` represents a dedicated institutional capability:
- **`StudentManager.tsx`**: Complete student lifecycle, photo capture, nominal roll filtering, and CSV batch import.
- **`Gradebook.tsx`**: CA1, CA2, Terminal Exam entry matrix with live aggregate calculation, pass/fail flags, and PDF downloads.
- **`BursarManager.tsx`**: Invoice generation, receipt printing, mobile money reconciliation, and debtor ledger.
- **`AttendanceManager.tsx`**: Roll call register supporting morning and afternoon sessions with visual heatmap rendering.
- **`LibraryManager.tsx`**: Textbook cataloging with Gemini AI cover recognition and barcode circulation.
- **`StaffTimebook.tsx`**: GPS-verified timebook check-in/out with distance readout.
- **`StudentPortal.tsx`**: Publicly accessible student portal for reviewing grades and fee balances.
- **`BackupManager.tsx`**: School owner console for exporting data snapshots and verifying SHA-256 hashes.

### 2.3 Companion Backend (`server.ts`, `server/`)
- **`server.ts`**: Express HTTP server running on port 3000. Hosts REST endpoints for `/api/timebook/*`, `/api/library/scan-cover`, `/api/sms/*`, and `/api/backups/*`.
- **`server/firebaseAuth.ts`**: Middleware that validates client Firebase ID tokens and enforces email verification.
- **`server/timebookEngine.ts`**: Implements the Haversine formula to compute geodesic distances between client coordinates and school campus boundaries.
- **`server/libraryScanner.ts`**: Interfaces with Google Gemini 2.5 Flash to extract metadata from textbook photos.
- **`server/backupBucket.ts`**: Streams encrypted `.json.gz` backups to remote S3 or Google Cloud Storage buckets.

### 2.4 Testing Suite (`tests/`)
Contains 14 test suites covering every critical calculation and business rule without requiring an active database or network connection. Executed via `npm test` (`tsx --test`).

---

*SecSchoolHub Codebase Structure Walkthrough — Version 1.0.0*
