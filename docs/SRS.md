# Software Requirements Specification (SRS)
## SecSchoolHub — Secondary School Management System

**Document Version:** 1.1.0  
**Date:** 2026-11-30  
**Prepared by:** Indelible Technologies  
**Standard:** Compliant with IEEE Std 830-1998 / ISO/IEC/IEEE 29148  

---

## 1. Introduction

### 1.1 Purpose
This document provides a comprehensive specification of the functional, non-functional, security, and interface requirements for **SecSchoolHub**, an enterprise-grade, offline-capable secondary school management system designed specifically for secondary educational institutions in Malawi (operating across Forms 1 to 4 under the Malawi National Examinations Board — MANEB guidelines for JCE and MSCE).

### 1.2 Scope
SecSchoolHub covers the full operational spectrum of a secondary school:
- Student lifecycle and demographic records management (Forms 1–4).
- Academic assessments, gradebook, class rankings, and JCE/MSCE points calculation.
- Fee structures, invoicing in Malawi Kwacha (MWK), payment receipts, and reconciliation.
- Automated parent SMS notifications via Africa's Talking and Twilio gateways.
- Daily attendance registers and visual heatmaps.
- Physical book cataloging with AI cover OCR, barcode/QR loan circulation, and digital reader.
- Staff digital timebook with GPS geofencing and Web Push notifications.
- Student/Parent self-service portal with offline access capabilities.
- Automated Firestore database snapshots and encrypted cloud backups.

### 1.3 Definitions, Acronyms, and Abbreviations
- **MANEB**: Malawi National Examinations Board.
- **JCE**: Junior Certificate of Education (Forms 1 and 2).
- **MSCE**: Malawi School Certificate of Education (Forms 3 and 4).
- **CA**: Continuous Assessment (CA1 and CA2).
- **MWK**: Malawi Kwacha (standard currency).
- **RBAC**: Role-Based Access Control.
- **PWA**: Progressive Web App.
- **VAPID**: Voluntary Application Server Identification for Web Push.
- **SIS**: Student Information System.
- **OCR**: Optical Character Recognition.
- **RTM**: Requirements Traceability Matrix.

---

## 2. Overall Description

### 2.1 Product Perspective
SecSchoolHub operates as a hybrid cloud and Progressive Web Application. The frontend is built on React 19, TypeScript, and Tailwind CSS v4, running client-side with full offline storage capabilities (HTML5 LocalStorage and Service Workers). The backend leverages Google Cloud / Firebase (Authentication, Cloud Firestore, Cloud Storage) combined with a Node.js/Express server providing server-side API integrations (Gemini AI Vision, SMS gateways, geofenced staff timebook, and backup storage).

```mermaid
graph TD
    Client[SecSchoolHub PWA Client] -->|Auth & Sync| Firebase[Firebase Auth & Firestore]
    Client -->|Offline Cache| LocalStore[(Browser LocalStorage & SW)]
    Client -->|REST APIs| NodeServer[Node.js Express Server]
    NodeServer -->|Book OCR| Gemini[Google Gemini AI]
    NodeServer -->|SMS Delivery| SMSGateway[Africa's Talking / Twilio]
    NodeServer -->|Encrypted Backups| StorageBucket[(S3 / GCS Storage Bucket)]
```

### 2.2 User Personas & Target Roles

#### Persona 1: Dr. Mary Chirwa — School Principal / Owner
- **Role:** Administrator & Chief Executive
- **Profile:** 52 years old, responsible for overall school governance, financial solvency, academic reputation, and compliance with Ministry of Education regulations.
- **Goals:** Monitor institutional enrollment metrics, audit fee collections in MWK, review board performance reports, and ensure data security via automated backups.
- **Pain Points:** Scattered paper registers, delayed fee reconciliation, inability to verify staff on-site attendance, risk of data loss during power outages.
- **Access Level:** Super Admin (unrestricted access to all modules, billing, user role assignments, and disaster recovery exports).

#### Persona 2: Mr. Peter Banda — Deputy Head Teacher (Academics)
- **Role:** Deputy Head & Form Master Coordinator
- **Profile:** 44 years old, manages 28 teaching staff, schedules term assessments, supervises student discipline and attendance across Forms 1 to 4.
- **Goals:** Track student attendance trends, flag chronic absentees, review class rankings, generate nominal rolls, and ensure timely report card distribution.
- **Pain Points:** Calculating MSCE 6-subject aggregates manually takes 2 weeks; paper report cards get damaged or lost.
- **Access Level:** Academic Admin (gradebook, student records, attendance heatmaps, report card generation).

#### Persona 3: Mrs. Grace Mwale — School Bursar
- **Role:** Finance & Billing Officer
- **Profile:** 38 years old, handles school fees, receipts, bank deposits, and mobile money reconciliations (Airtel Money / TNM Mpamba).
- **Goals:** Batch-generate term invoices, print official receipts immediately, identify outstanding arrears, and send automated fee reminder SMS to parents.
- **Pain Points:** High default rate due to poor parent communication; manual receipt books prone to mathematical errors and reconciliation disputes.
- **Access Level:** Bursar / Finance (invoicing, payments, ledger, parent SMS notifications).

#### Persona 4: Mr. Kondwani Phiri — Senior Science Teacher & Form 3 Master
- **Role:** Subject Teacher & Form Master
- **Profile:** 31 years old, teaches Physical Science and Biology to 140 students across Form 3A and 3B.
- **Goals:** Rapidly enter CA1, CA2, and terminal examination marks from his mobile phone or laptop; view score distributions and record term conduct remarks.
- **Pain Points:** Entering scores into desktop spreadsheets without internet access; recalculating points on MANEB 1–9 scales manually.
- **Access Level:** Teacher (assigned subjects grading, class roll call attendance, student profile remarks).

#### Persona 5: Ms. Tiwonge Nkhoma — School Librarian
- **Role:** Library & Media Center Manager
- **Profile:** 29 years old, oversees a library of 4,500 books and textbooks, managing loans and digital learning resources.
- **Goals:** Catalog physical textbooks with barcode/ISBN scanning; scan book covers with AI to avoid typing; track student borrowings and overdue fines.
- **Pain Points:** Lost textbooks due to paper checkout ledgers; long queues during break time textbook return periods.
- **Access Level:** Librarian (library catalog, circulation checkout/returns, digital document reader).

#### Persona 6: Mr. & Mrs. Tembo — Student Guardian
- **Role:** Parent / Guardian
- **Profile:** Parents of a Form 2 boarding student; live 120 km from the school; rely on mobile smartphones.
- **Goals:** Check child's terminal report card grades, monitor fee balance in real time, receive SMS updates, and download term reports offline.
- **Pain Points:** Travelling long distances to pick up physical report cards; lack of visibility into student school attendance and arrears.
- **Access Level:** Portal (authenticated via unique Student Admission Number and secure PIN).

---

## 3. Data Dictionary

The SecSchoolHub data model is implemented via Cloud Firestore collections and client-side models:

| Entity Name | Collection Path | Field Name | Data Type | Constraints / Format | Description |
|---|---|---|---|---|---|
| **School** | `schools/{schoolId}` | `id` | String | Unique UUID / alphanumeric | Primary school identifier |
| | | `name` | String | 3–100 characters | Official institution name |
| | | `registrationNumber` | String | Alphanumeric (e.g. `MW/SEC/2026/04`) | Ministry registration number |
| | | `geofence` | Object | `{ lat: Number, lng: Number, radius: Number }` | GPS coordinates and radius (meters) for timebook |
| | | `academicYear` | String | Format: `YYYY/YYYY` | Current active academic calendar year |
| **Student** | `schools/{id}/students/{studentId}` | `admissionNumber` | String | Unique per school (e.g. `SH-2026-0042`) | Student school roll code |
| | | `fullName` | String | Mandatory, non-empty | Student full name |
| | | `gender` | Enum | `'MALE' \| 'FEMALE'` | Biological gender |
| | | `formLevel` | Integer | `1 \| 2 \| 3 \| 4` | Secondary form level |
| | | `stream` | String | e.g. `'A'`, `'B'`, `'North'` | Class section/stream |
| | | `guardianPhone` | String | E.164 format (`+265XXXXXXXXX`) | Primary parent mobile number for SMS |
| | | `photoUrl` | String | Base64 or HTTPS URL, <= 160 KB | Student portrait image |
| | | `portalPin` | String | 4–6 digit numeric hash | Portal authentication PIN |
| **GradeRecord** | `schools/{id}/grades/{gradeId}` | `studentId` | String | Foreign Key -> `students.id` | Target student identifier |
| | | `subject` | String | MANEB subject code/name | e.g. `'English'`, `'Mathematics'` |
| | | `ca1` | Number | `0.0` to `20.0` (nullable) | Continuous Assessment 1 score |
| | | `ca2` | Number | `0.0` to `20.0` (nullable) | Continuous Assessment 2 score |
| | | `exam` | Number | `0.0` to `60.0` (nullable) | End of Term Examination score |
| | | `total` | Number | Computed: `ca1 + ca2 + exam` (0–100) | Composite final percentage |
| | | `manebPoint` | Integer | `1` to `9` (1=Distinction, 9=Fail) | MANEB grading standard point |
| **FeeInvoice** | `schools/{id}/invoices/{invId}` | `invoiceNumber` | String | Unique (e.g. `INV-2026-0129`) | Official invoice reference |
| | | `studentId` | String | Foreign Key -> `students.id` | Invoiced student |
| | | `term` | Integer | `1 \| 2 \| 3` | Academic term number |
| | | `totalAmount` | Number | > 0, currency MWK | Total billed tuition and charges |
| | | `totalPaid` | Number | >= 0, currency MWK | Cumulative amount paid to date |
| | | `balance` | Number | Computed: `totalAmount - totalPaid` | Outstanding arrears |
| | | `status` | Enum | `'UNPAID' \| 'PARTIAL' \| 'PAID'` | Current payment state |
| **FeeReceipt** | `schools/{id}/receipts/{rcptId}` | `receiptNumber` | String | Unique (e.g. `RCP-2026-0841`) | Sequential receipt code |
| | | `invoiceId` | String | Foreign Key -> `invoices.id` | Target invoice reference |
| | | `amount` | Number | > 0, currency MWK | Payment sum received |
| | | `paymentMethod` | Enum | `'CASH' \| 'BANK_DEPOSIT' \| 'AIRTEL_MONEY' \| 'TNM_MPAMBA'` | Transaction channel |
| | | `receivedBy` | String | User ID of staff bursar | Staff accountability reference |
| **Attendance** | `schools/{id}/attendance/{attId}` | `date` | String | ISO `YYYY-MM-DD` | Attendance roll date |
| | | `formLevel` | Integer | `1 \| 2 \| 3 \| 4` | Form level |
| | | `stream` | String | Stream code | Class stream |
| | | `records` | Array | `Array<{ studentId: String, status: 'P'\|'A'\|'L' }>` | Roll call entries |
| **Book** | `schools/{id}/books/{bookId}` | `isbn` | String | Valid ISBN-10 or ISBN-13 | International Standard Book Number |
| | | `title` | String | Mandatory | Publication title |
| | | `author` | String | Mandatory | Author or editorial credit |
| | | `category` | String | e.g. `'Sciences'`, `'Humanities'` | Library classification |
| | | `totalCopies` | Integer | >= 1 | Total inventory count |
| | | `availableCopies`| Integer | `0` to `totalCopies` | Remaining shelf count |
| **Timebook** | `schools/{id}/timebook/{entryId}` | `userId` | String | Foreign Key -> `users.id` | Staff member identifier |
| | | `date` | String | ISO `YYYY-MM-DD` | Working day |
| | | `checkInTime` | String | ISO Timestamp | Time of arrival |
| | | `checkInGps` | Object | `{ lat: Number, lng: Number, distanceMeters: Number, verified: Boolean }` | GPS validation result |
| | | `checkOutTime` | String | ISO Timestamp (nullable) | Time of departure |

---

## 4. Mermaid Sequence Flows

### 4.1 Flow 1: Authentication & Token Verification
```mermaid
sequenceDiagram
    autonumber
    actor User as Staff / Teacher
    participant PWA as Client PWA (React 19)
    participant Auth as Firebase Authentication
    participant NodeAPI as Express Backend (/api)
    participant Firestore as Cloud Firestore

    User->>PWA: Enter email & password
    PWA->>Auth: signInWithEmailAndPassword(email, password)
    Auth-->>PWA: UserCredential (JWT ID Token)
    PWA->>NodeAPI: GET /api/timebook/my-status (Bearer <Token>)
    NodeAPI->>NodeAPI: requireFirebaseAuth Middleware (Verify Token & Signature)
    alt Token Invalid / Expired
        NodeAPI-->>PWA: 401 Unauthorized
        PWA-->>User: Display session expiration prompt
    else Token Valid
        NodeAPI->>Firestore: Fetch user role & permissions
        Firestore-->>NodeAPI: User document (Role: Teacher)
        NodeAPI-->>PWA: 200 OK (Status & Geofence Config)
        PWA-->>User: Render Dashboard
    end
```

### 4.2 Flow 2: Continuous Assessment & Class Ranking
```mermaid
sequenceDiagram
    autonumber
    actor Teacher as Subject Teacher
    participant PWA as Client PWA
    participant Rules as Firestore Security Rules
    participant DB as Cloud Firestore

    Teacher->>PWA: Input CA1, CA2, and Exam scores
    PWA->>PWA: Validate score bounds (CA1<=20, CA2<=20, Exam<=60)
    PWA->>PWA: Compute composite total & MANEB point (1-9)
    PWA->>DB: Batch write grade records
    DB->>Rules: Evaluate request.auth != null && request.auth.role in ['teacher', 'admin']
    Rules-->>DB: Access Granted
    DB-->>PWA: Commit Confirmed
    Teacher->>PWA: Trigger "Compute Form Rankings"
    PWA->>PWA: Sort scores, resolve ties, calculate JCE & MSCE Best 6 aggregates
    PWA->>PWA: Generate Single-Page PDF Report Cards
    PWA-->>Teacher: Download / Print Ready Report Cards
```

### 4.3 Flow 3: Fee Payment, Invoicing & Parent SMS Dispatch
```mermaid
sequenceDiagram
    autonumber
    actor Bursar as School Bursar
    participant PWA as Client PWA
    participant DB as Cloud Firestore
    participant NodeAPI as Express Backend (/api/sms/send)
    participant SMS as Africa's Talking / Twilio

    Bursar->>PWA: Enter payment (Amount: MWK 75,000, Method: Airtel Money)
    PWA->>DB: Transaction: Create Receipt & Update Invoice totalPaid/balance
    DB-->>PWA: Transaction Committed
    PWA->>NodeAPI: POST /api/sms/send (Parent Phone, Message with Balance)
    NodeAPI->>NodeAPI: Validate Phone E.164 (+265) & Sanitize Message
    alt Live SMS Credentials Configured
        NodeAPI->>SMS: Dispatch SMS via HTTP API
        SMS-->>NodeAPI: 200 OK (MessageId: ATX-8921)
        NodeAPI-->>PWA: { success: true, mode: 'LIVE', messageId: 'ATX-8921' }
    else Sandbox / Test Mode
        NodeAPI-->>PWA: { success: true, mode: 'SANDBOX', preview: 'Logged to console' }
    end
    PWA-->>Bursar: Display printable official receipt & SMS confirmation
```

### 4.4 Flow 4: Staff Timebook GPS Geofenced Check-In
```mermaid
sequenceDiagram
    autonumber
    actor Staff as Staff Member
    participant PWA as Client PWA
    participant GPS as Device Geolocation API
    participant NodeAPI as Express Backend (/api/timebook/check-in)
    participant DB as Cloud Firestore

    Staff->>PWA: Tap "Clock In"
    PWA->>GPS: navigator.geolocation.getCurrentPosition()
    GPS-->>PWA: Return { latitude, longitude, accuracy }
    PWA->>NodeAPI: POST /api/timebook/check-in (Token, lat, lng)
    NodeAPI->>NodeAPI: Haversine Formula: Calculate distance to School Geofence
    alt Distance > School Radius (e.g. > 150m)
        NodeAPI-->>PWA: 403 Forbidden ("Outside authorized school premises: 340m away")
        PWA-->>Staff: Red banner: Clock-in rejected due to off-site location
    else Distance <= School Radius
        NodeAPI->>DB: Create TimebookEntry (Timestamp, verified: true)
        DB-->>NodeAPI: Document saved
        NodeAPI-->>PWA: 200 OK { verified: true, distanceMeters: 42 }
        PWA-->>Staff: Green check: Clock-in verified successfully
    end
```

### 4.5 Flow 5: Cloud Snapshot & Encrypted Vault Backup
```mermaid
sequenceDiagram
    autonumber
    actor Admin as School Owner / Admin
    participant PWA as Client PWA
    participant NodeAPI as Express Backend (/api/backups)
    participant DB as Cloud Firestore
    participant Storage as Cloud Storage / S3 Bucket

    Admin->>PWA: Tap "Generate Backup Snapshot"
    PWA->>NodeAPI: POST /api/backups/create (Bearer <Token>)
    NodeAPI->>DB: Fetch all collections (students, grades, fees, books, timebook)
    DB-->>NodeAPI: JSON Documents Payload
    NodeAPI->>NodeAPI: Compress to JSON/GZIP & compute SHA-256 Checksum
    NodeAPI->>NodeAPI: Write snapshot to local vault (.data/backups/)
    opt External Cloud Storage Configured
        NodeAPI->>Storage: Upload Encrypted Archive (S3 / GCS HMAC)
        Storage-->>NodeAPI: 200 OK (ETag / Object URL)
    end
    NodeAPI-->>PWA: 200 OK { filename: "backup-2026-11-30.json", sha256: "9f8a...", size: "1.4MB" }
    PWA-->>Admin: Show verified backup card with download & restore options
```

---

## 5. System Features & Functional Requirements

### 5.1 Student Information System (SIS)
- **REQ-SIS-1**: The system shall record student records including Admission Number, Full Name, Gender, Date of Birth, Form Level (Form 1–4), Stream/Section, Guardian Name, Primary Contact Phone, and Residential Address.
- **REQ-SIS-2**: The system shall support capturing student portrait photographs via device camera or file upload, validating that portraits are valid base64 data URLs under 160 KB.
- **REQ-SIS-3**: The system shall support bulk CSV student importation with auto-detection of headers and validation of mandatory fields.
- **REQ-SIS-4**: The system shall allow generating printable student ID cards and printable nominal rolls filtered by Form, Stream, or Gender.

### 5.2 Academic Assessment & Grading System
- **REQ-GRD-1**: Continuous Assessment components shall comprise CA1 (maximum 20 marks), CA2 (maximum 20 marks), and End-of-Term Examination (maximum 60 marks), summing to a 100% composite score.
- **REQ-GRD-2**: The system shall calculate points based on the Malawi National Secondary standard:
  - **1 (90% – 100%)**: Distinction (Excellent)
  - **2 (80% – 89%)**: Distinction
  - **3 (70% – 79%)**: Credit (Very Good)
  - **4 (60% – 69%)**: Credit (Good)
  - **5 (55% – 59%)**: Credit (Satisfactory)
  - **6 (50% – 54%)**: Credit (Fair)
  - **7 (45% – 49%)**: Pass
  - **8 (40% – 44%)**: Pass
  - **9 (0% – 39%)**: Fail
- **REQ-GRD-3**: For MSCE level (Forms 3 and 4), the system shall automatically calculate the best 6 subjects aggregate including English.
- **REQ-GRD-4**: The system shall automatically compute class ranks, form positions, subject averages, standard deviations, and generate CA score-drop alerts.
- **REQ-GRD-5**: The system shall generate official single-page PDF Student Terminal Report Cards with school badge, student photo, grading key, and teacher remarks.
- **REQ-GRD-6**: The system shall export executive summary academic reports for the Board of Governors (BoG) in PDF and CSV.

### 5.3 Fees, Billing & Bursar Management
- **REQ-FEE-1**: The system shall support customizable fee structures in Malawi Kwacha (MWK), including Tuition, Boarding, Development, Examination, and PTA funds.
- **REQ-FEE-2**: Invoices shall be batch-generated for an entire Form or issued individually.
- **REQ-FEE-3**: Each payment transaction shall generate an immutable receipt with a unique receipt reference, timestamp, payment method (Cash, Bank Deposit, Mobile Money: Airtel Money/TNM Mpamba), and automatically increment the invoice's `totalPaid` field.
- **REQ-FEE-4**: The system shall provide an audit ledger of fee collection, arrears summaries, and real-time reconciliation against student enrolment.

### 5.4 SMS Gateway & Parent Communication
- **REQ-SMS-1**: The system shall integrate with Africa's Talking API and Twilio API to deliver SMS messages to Malawian mobile networks (Airtel Malawi +265 9x, TNM +265 8x).
- **REQ-SMS-2**: The system shall automatically dispatch transactional SMS alerts upon fee invoicing and receipt payment logging.
- **REQ-SMS-3**: The system shall provide a Bulk SMS broadcasting interface to message parents by class or whole school with personalized merge tags.
- **REQ-SMS-4**: In the absence of live SMS credentials, the system shall operate in Sandbox Preview mode without disrupting user workflows.

### 5.5 Attendance Register & Heatmaps
- **REQ-ATT-1**: Teachers shall be able to record daily morning and afternoon roll calls per stream within under 60 seconds.
- **REQ-ATT-2**: The system shall compute monthly attendance percentages and visualize historical patterns using color-coded monthly calendar heatmaps.
- **REQ-ATT-3**: Automatic alerts shall flag students whose attendance drops below institutional thresholds (e.g., < 80%).

### 5.6 Smart Library Management
- **REQ-LIB-1**: The system shall allow cataloging physical books with ISBN, Title, Author, Category, Copies Count, and Shelf Location.
- **REQ-LIB-2**: The system shall support AI-assisted book cover scanning using Google Gemini Vision to automatically extract title, author, and summary from camera images.
- **REQ-LIB-3**: The system shall support camera-based barcode (EAN-13/ISBN) and QR code scanning for rapid circulation checkouts and returns.
- **REQ-LIB-4**: The system shall track active loans, overdue fines, and borrowing histories per student and teacher.
- **REQ-LIB-5**: The system shall include an embedded digital document reader supporting PDF files and Microsoft Word (`.docx`) materials.

### 5.7 Staff Digital Timebook & Geofencing
- **REQ-TIM-1**: Staff members shall sign in and out of the daily digital timebook using their smartphone or school tablet.
- **REQ-TIM-2**: The system shall verify staff GPS location against configured school geofence coordinates and radius (in meters) to prevent off-site clock-ins.
- **REQ-TIM-3**: The system shall deliver Web Push (VAPID) reminders to staff for clock-in and clock-out schedules.
- **REQ-TIM-4**: Administrators shall have access to monthly staff punctuality summaries and timebook audit logs.

### 5.8 Student & Guardian Self-Service Portal
- **REQ-POR-1**: Students/Guardians shall access the portal using their unique school-issued Registration Code and Admission Number / PIN.
- **REQ-POR-2**: The portal shall present terminal examination results, historical trends, fee balances, and school announcements.
- **REQ-POR-3**: The portal shall cache loaded academic records into browser local storage to enable subsequent access without active internet connectivity.

### 5.9 Database Backup & Data Protection
- **REQ-BAK-1**: School owners shall be able to trigger full snapshot backups of school data on-demand or schedule automated backups.
- **REQ-BAK-2**: The system shall support storing backup archives in an encrypted local vault or syncing to an external S3-compatible or Google Cloud Storage bucket.
- **REQ-BAK-3**: Every backup archive shall generate a cryptographic SHA-256 hash for tamper verification.

---

## 6. Requirements Traceability Matrix (RTM)

The matrix below links each functional requirement to its implementation code components and verification test suites:

| Requirement ID | Requirement Description | Implementation Module | Source File(s) | Verification Test Suite |
|---|---|---|---|---|
| **REQ-SIS-1** | Student demographic profile recording | Student Management | `src/school/StudentManager.tsx` | `tests/studentCsvImport.test.ts` |
| **REQ-SIS-2** | Student portrait camera capture & sizing | Student Portrait Helper | `src/utils/studentPhotoHelper.ts` | `tests/studentPhotoHelper.test.ts` |
| **REQ-SIS-3** | Bulk CSV student importation & validation | CSV Import Utility | `src/utils/studentCsvImport.ts` | `tests/studentCsvImport.test.ts` |
| **REQ-SIS-4** | Nominal rolls & ID cards generation | Reports & Printing | `src/school/NominalRoll.tsx` | `tests/boardPdfExport.test.ts` |
| **REQ-GRD-1** | CA1, CA2 & Exam score components (100%) | Academic Gradebook | `src/school/Gradebook.tsx` | `tests/registerAndRanking.test.ts` |
| **REQ-GRD-2** | MANEB 1–9 points calculation | Grading Calculator | `src/utils/termPerformanceUtils.ts`| `tests/termPerformanceUtils.test.ts`|
| **REQ-GRD-3** | MSCE Best 6 subjects aggregate computation | MSCE Aggregate Engine | `src/utils/termPerformanceUtils.ts`| `tests/termPerformanceUtils.test.ts`|
| **REQ-GRD-4** | Class ranks, percentiles & tie resolution | Ranking Engine | `src/utils/rankingUtils.ts` | `tests/registerAndRanking.test.ts` |
| **REQ-GRD-5** | Single-page official PDF report cards | Report Card Generator | `src/utils/reportCardTemplates.ts` | `tests/reportCardTemplates.test.ts` |
| **REQ-GRD-6** | Board of Governors (BoG) executive export | Board Summary Export | `src/utils/boardPdfExport.ts` | `tests/boardPdfExport.test.ts` |
| **REQ-FEE-1** | Customizable fee structures in MWK | Fees & Invoicing | `src/school/BursarManager.tsx` | `tests/registerAndRanking.test.ts` |
| **REQ-FEE-2** | Batch term invoice issuance | Billing Engine | `src/school/BursarManager.tsx` | `tests/registerAndRanking.test.ts` |
| **REQ-FEE-3** | Immutable receipts & balance incrementation| Receipt Ledger | `src/school/ReceiptDialog.tsx` | `tests/registerAndRanking.test.ts` |
| **REQ-FEE-4** | Arrears calculation & reconciliation | Financial Audit | `src/school/FeeArrearsTable.tsx` | `tests/registerAndRanking.test.ts` |
| **REQ-SMS-1** | Africa's Talking & Twilio API integration | SMS Gateway Service | `server/server.ts` | `tests/bulkSmsUtils.test.ts` |
| **REQ-SMS-2** | Transactional SMS on payment & invoicing | SMS Dispatcher | `src/utils/smsNotifier.ts` | `tests/bulkSmsUtils.test.ts` |
| **REQ-SMS-3** | Bulk SMS broadcast with template tags | Bulk SMS Engine | `src/utils/bulkSmsUtils.ts` | `tests/bulkSmsUtils.test.ts` |
| **REQ-SMS-4** | Safe sandbox preview mode | SMS Mock Gateway | `server/server.ts` | `tests/bulkSmsUtils.test.ts` |
| **REQ-ATT-1** | Rapid roll call attendance recording | Attendance Register | `src/school/AttendanceManager.tsx`| `tests/attendanceHeatmap.test.ts` |
| **REQ-ATT-2** | Monthly calendar attendance heatmaps | Heatmap Visualizer | `src/components/AttendanceHeatmap.tsx`| `tests/attendanceHeatmap.test.ts` |
| **REQ-ATT-3** | Chronic absenteeism threshold flagging | Attendance Monitor | `src/school/AttendanceAnalytics.tsx`| `tests/attendanceHeatmap.test.ts` |
| **REQ-LIB-1** | Physical book inventory cataloging | Library Management | `src/school/LibraryManager.tsx` | `tests/libraryScanner.test.ts` |
| **REQ-LIB-2** | AI cover OCR via Google Gemini Vision | Gemini Microservice | `server/libraryScanner.ts` | `tests/libraryScanner.test.ts` |
| **REQ-LIB-3** | Barcode & QR code camera circulation | Circulation Scanner | `src/school/CirculationScanner.tsx`| `tests/libraryCirculationScanner.test.ts`|
| **REQ-LIB-4** | Loan lifecycle & overdue tracking | Loan Registry | `src/school/LoanRegistry.tsx` | `tests/libraryCirculationScanner.test.ts`|
| **REQ-LIB-5** | Embedded PDF and Docx digital reader | Digital Reader | `src/components/DocViewer.tsx` | `tests/libraryCirculationScanner.test.ts`|
| **REQ-TIM-1** | Staff daily digital check-in & checkout | Timebook Client | `src/school/StaffTimebook.tsx` | `tests/timebook.test.ts` |
| **REQ-TIM-2** | GPS geofence coordinate verification | Haversine Verifier | `server/timebookEngine.ts` | `tests/timebook.test.ts` |
| **REQ-TIM-3** | Web Push (VAPID) schedule reminders | Push Notification Svc| `server/server.ts` | `tests/timebook.test.ts` |
| **REQ-TIM-4** | Monthly staff punctuality audit logs | Timebook Audit | `src/school/TimebookAnalytics.tsx`| `tests/timebook.test.ts` |
| **REQ-POR-1** | Student/Guardian login with RegCode & PIN | Portal Authentication | `src/school/StudentPortal.tsx` | `tests/studentPortalUtils.test.ts` |
| **REQ-POR-2** | Terminal results, fee balance & notices | Portal Dashboard | `src/school/PortalDashboard.tsx` | `tests/studentDashboardRemarks.test.ts`|
| **REQ-POR-3** | Offline browser cache persistence | Offline Service Worker| `src/utils/portalOfflineCache.ts` | `tests/studentPortalUtils.test.ts` |
| **REQ-BAK-1** | On-demand & automated database snapshots | Backup Manager | `src/school/BackupManager.tsx` | `tests/backupUtils.test.ts` |
| **REQ-BAK-2** | Local vault storage & S3/GCS cloud sync | Backup Sync Service | `server/backupBucket.ts` | `tests/backupUtils.test.ts` |
| **REQ-BAK-3** | Cryptographic SHA-256 tamper verification | Hash Verifier | `src/utils/backupUtils.ts` | `tests/backupUtils.test.ts` |

---

## 7. External Interface Requirements

### 7.1 User Interfaces
- Intuitive, responsive web interface conforming to modern design standards (GitHub/Tailwind aesthetic).
- Seamless toggle between Light Mode and Dark Mode.
- Fully accessible keyboard navigation and mobile-first responsive breakpoints.

### 7.2 Hardware Interfaces
- **Camera Sensor**: HTML5 `MediaDevices.getUserMedia` API for live barcode scanning, student portrait photos, and book cover OCR.
- **Geolocation Sensor**: HTML5 `navigator.geolocation` API for GPS coordinate verification.

### 7.3 Software & Cloud Interfaces
- **Firebase Auth**: User authentication, session management, and JWT token issuance.
- **Cloud Firestore**: Real-time NoSQL cloud database with offline indexedDB caching.
- **Google Gemini API**: Multimodal Vision API (`gemini-2.5-flash` / `@google/genai`) for book cover parsing.
- **SMS APIs**: Africa's Talking REST API and Twilio REST API.
- **Web Push**: VAPID protocol compliant push notifications.

---

## 8. Non-Functional Requirements

### 8.1 Performance Requirements
- Client page navigation and module switching shall render in < 150 ms.
- Report card PDF generation for a class of 60 students shall complete in < 3 seconds client-side.
- The web application initial bundle size shall remain under 1.5 MB compressed.

### 8.2 Security Requirements
- All database read and write operations shall strictly enforce Firestore Security Rules with no unauthorized data leaks.
- Passwords and authentication tokens shall never be logged or transmitted in plain text.
- PII (phone numbers, financial balances) shall only be visible to authenticated, authorized roles.
- Cross-tenant data isolation: schools cannot view or alter another school's documents.

### 8.3 Reliability & Availability
- The system shall function gracefully during internet dropouts via service workers and client-side storage.
- All failed financial transactions shall roll back atomically without partial writes.

---

*End of Software Requirements Specification (SRS).*
