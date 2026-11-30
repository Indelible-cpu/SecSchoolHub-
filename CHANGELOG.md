# Changelog
All notable changes to the **SecSchoolHub** project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.1.0] - 2026-11-30

### Added
- **ISO/IEC/IEEE 29148 & IEEE 830 Specification**: Expanded `docs/SRS.md` with complete User Personas, Data Dictionary, 5 Mermaid Sequence Flows, and Requirements Traceability Matrix (RTM).
- **Staff & Admin Operations Handbook**: Added `docs/ADMIN_GUIDE.md` detailing login procedures, student admissions, fee reconciliation, and SMS/newsletter broadcasting.
- **QA & Testing Plan**: Added `docs/TESTING.md` detailing 10 comprehensive end-to-end test cases and Google Lighthouse mobile audit targets.
- **Database Operations Runbook**: Added `docs/DATABASE.md` detailing Cloud Firestore collections, PostgreSQL connection pooling (`POSTGRES_URL` vs `DIRECT_URL`), Prisma ORM models, migration workflows, and backup/restore procedures (`pg_dump` and snapshot verification).
- **Disaster Recovery & Rollback Plan**: Added `docs/DISASTER_RECOVERY.md` defining outage severity tiers (P1–P4), one-click Firebase Hosting rollbacks, database failover procedures, and post-mortem RCA templates.
- **API Specification**: Added `docs/API.md` providing complete endpoint schemas, Bearer token security, curl examples, and HTTP status codes.
- **Codebase Structure Walkthrough**: Added `docs/PROJECT_STRUCTURE.md` providing a guided filesystem architecture map.
- **Contributing Guidelines**: Added `docs/CONTRIBUTING.md` with Git branching workflows, Conventional Commits, TypeScript standards, and PR checklist.
- **Enhanced Security Policy**: Expanded `docs/SECURITY.md` with private vulnerability disclosure policy, credential hygiene, parameterized query enforcement, and anti-bot honeypot controls.

### Changed
- Standardized environment template `.env.example` with clear documentation for all live, sandbox, and database variables.
- Updated System Architecture in `docs/ARCHITECTURE.md` with React 19 / Tailwind CSS v4 design tokens and component hierarchy.

---

## [1.0.0] - 2026-11-27

### Added
- **Core SIS Engine**: Student directory, demographic records, camera portrait capture, and bulk CSV import.
- **Academic Gradebook**: Continuous Assessment (CA1, CA2) and Terminal Exam grading with automated MANEB 1–9 points calculation and MSCE Best 6 subjects aggregate.
- **Bursar Invoicing & Receipts**: Fee structures in Malawi Kwacha (MWK), batch invoicing, receipt generation, and debtor ledgers.
- **SMS Gateway**: Integration with Africa's Talking API and Twilio API with sandbox preview mode.
- **Attendance Register**: Daily roll call tracking with D3-powered calendar heatmaps and absenteeism alerts.
- **Smart Library Management**: Google Gemini Multimodal Vision book cover OCR and camera barcode/QR circulation checkouts.
- **Staff Digital Timebook**: Geofenced GPS check-in/out using the Haversine formula and VAPID Web Push notification reminders.
- **Student & Parent Portal**: Read-only academic results and fee balances with offline IndexedDB/LocalStorage caching.
- **Automated Backup Engine**: Full Cloud Firestore snapshot export with SHA-256 integrity hash and optional S3/GCS cloud bucket sync.
- **CI/CD Pipeline**: GitHub Actions workflow for automatic deployment to Firebase Hosting CDN upon merge to `main`.
