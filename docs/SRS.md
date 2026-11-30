# Software Requirements Specification (SRS)
## SecSchoolHub — Secondary School Management System

**Document Version:** 1.0.0  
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

### 2.2 User Classes and Personas
1. **School Owner / Head Teacher**: Executive institutional control, financial oversight, staff role assignment, academic audit, and database backups.
2. **Deputy Head Teacher**: Academic administration, curriculum tracking, student discipline, attendance monitoring, and timetable coordination.
3. **Form Master / Class Teacher**: Class register management, report card remarks, and aggregate class performance review.
4. **Subject Teacher**: Score entry for CA1, CA2, and terminal examinations for assigned subjects.
5. **School Bursar**: Invoicing, payment collection, receipt issuing, debt management, and parent fee reminders.
6. **Librarian**: Book acquisition, cataloging, barcode/QR loan circulation, and digital library curation.
7. **Staff Member**: Digital timebook check-in and checkout within school GPS boundaries.
8. **Student / Guardian**: Read-only access to academic report cards, fee balances, and school notices via registration code and PIN.

### 2.3 Operating Environment
- **Client Devices**: Desktop computers, laptops, tablets, and smartphones (iOS Safari, Android Chrome, Windows/macOS Edge/Chrome/Firefox).
- **Network Conditions**: Full online connectivity, intermittent connectivity, or completely offline (for cached student portal access).
- **Hardware Integration**: Device camera (webcam/mobile) for student photo capture, barcode/QR scanning, and book cover OCR; GPS location sensor for staff timebook verification.

---

## 3. System Features & Functional Requirements

### 3.1 Student Information System (SIS)
- **REQ-SIS-1**: The system shall record student records including Admission Number, Full Name, Gender, Date of Birth, Form Level (Form 1–4), Stream/Section, Guardian Name, Primary Contact Phone, and Residential Address.
- **REQ-SIS-2**: The system shall support capturing student portrait photographs via device camera or file upload, validating that portraits are valid base64 data URLs under 160 KB.
- **REQ-SIS-3**: The system shall support bulk CSV student importation with auto-detection of headers and validation of mandatory fields.
- **REQ-SIS-4**: The system shall allow generating printable student ID cards and printable nominal rolls filtered by Form, Stream, or Gender.

### 3.2 Academic Assessment & Grading System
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

### 3.3 Fees, Billing & Bursar Management
- **REQ-FEE-1**: The system shall support customizable fee structures in Malawi Kwacha (MWK), including Tuition, Boarding, Development, Examination, and PTA funds.
- **REQ-FEE-2**: Invoices shall be batch-generated for an entire Form or issued individually.
- **REQ-FEE-3**: Each payment transaction shall generate an immutable receipt with a unique receipt reference, timestamp, payment method (Cash, Bank Deposit, Mobile Money: Airtel Money/TNM Mpamba), and automatically increment the invoice's `totalPaid` field.
- **REQ-FEE-4**: The system shall provide an audit ledger of fee collection, arrears summaries, and real-time reconciliation against student enrolment.

### 3.4 SMS Gateway & Parent Communication
- **REQ-SMS-1**: The system shall integrate with Africa's Talking API and Twilio API to deliver SMS messages to Malawian mobile networks (Airtel Malawi +265 9x, TNM +265 8x).
- **REQ-SMS-2**: The system shall automatically dispatch transactional SMS alerts upon fee invoicing and receipt payment logging.
- **REQ-SMS-3**: The system shall provide a Bulk SMS broadcasting interface to message parents by class or whole school with personalized merge tags.
- **REQ-SMS-4**: In the absence of live SMS credentials, the system shall operate in Sandbox Preview mode without disrupting user workflows.

### 3.5 Attendance Register & Heatmaps
- **REQ-ATT-1**: Teachers shall be able to record daily morning and afternoon roll calls per stream within under 60 seconds.
- **REQ-ATT-2**: The system shall compute monthly attendance percentages and visualize historical patterns using color-coded monthly calendar heatmaps.
- **REQ-ATT-3**: Automatic alerts shall flag students whose attendance drops below institutional thresholds (e.g., < 80%).

### 3.6 Smart Library Management
- **REQ-LIB-1**: The system shall allow cataloging physical books with ISBN, Title, Author, Category, Copies Count, and Shelf Location.
- **REQ-LIB-2**: The system shall support AI-assisted book cover scanning using Google Gemini Vision to automatically extract title, author, and summary from camera images.
- **REQ-LIB-3**: The system shall support camera-based barcode (EAN-13/ISBN) and QR code scanning for rapid circulation checkouts and returns.
- **REQ-LIB-4**: The system shall track active loans, overdue fines, and borrowing histories per student and teacher.
- **REQ-LIB-5**: The system shall include an embedded digital document reader supporting PDF files and Microsoft Word (`.docx`) materials.

### 3.7 Staff Digital Timebook & Geofencing
- **REQ-TIM-1**: Staff members shall sign in and out of the daily digital timebook using their smartphone or school tablet.
- **REQ-TIM-2**: The system shall verify staff GPS location against configured school geofence coordinates and radius (in meters) to prevent off-site clock-ins.
- **REQ-TIM-3**: The system shall deliver Web Push (VAPID) reminders to staff for clock-in and clock-out schedules.
- **REQ-TIM-4**: Administrators shall have access to monthly staff punctuality summaries and timebook audit logs.

### 3.8 Student & Guardian Self-Service Portal
- **REQ-POR-1**: Students/Guardians shall access the portal using their unique school-issued Registration Code and Admission Number / PIN.
- **REQ-POR-2**: The portal shall present terminal examination results, historical trends, fee balances, and school announcements.
- **REQ-POR-3**: The portal shall cache loaded academic records into browser local storage to enable subsequent access without active internet connectivity.

### 3.9 Database Backup & Data Protection
- **REQ-BAK-1**: School owners shall be able to trigger full snapshot backups of school data on-demand or schedule automated backups.
- **REQ-BAK-2**: The system shall support storing backup archives in an encrypted local vault or syncing to an external S3-compatible or Google Cloud Storage bucket.
- **REQ-BAK-3**: Every backup archive shall generate a cryptographic SHA-256 hash for tamper verification.

---

## 4. External Interface Requirements

### 4.1 User Interfaces
- Intuitive, responsive web interface conforming to modern design standards (GitHub/Tailwind aesthetic).
- Seamless toggle between Light Mode and Dark Mode.
- Fully accessible keyboard navigation and mobile-first responsive breakpoints.

### 4.2 Hardware Interfaces
- **Camera Sensor**: HTML5 `MediaDevices.getUserMedia` API for live barcode scanning, student portrait photos, and book cover OCR.
- **Geolocation Sensor**: HTML5 `navigator.geolocation` API for GPS coordinate verification.

### 4.3 Software & Cloud Interfaces
- **Firebase Auth**: User authentication, session management, and JWT token issuance.
- **Cloud Firestore**: Real-time NoSQL cloud database.
- **Google Gemini API**: Multimodal Vision API (`gemini-2.5-flash` / `@google/genai`) for book cover parsing.
- **SMS APIs**: Africa's Talking REST API and Twilio REST API.
- **Web Push**: VAPID protocol compliant push notifications.

---

## 5. Non-Functional Requirements

### 5.1 Performance Requirements
- Client page navigation and module switching shall render in < 150 ms.
- Report card PDF generation for a class of 60 students shall complete in < 3 seconds client-side.
- The web application initial bundle size shall remain under 1.5 MB compressed.

### 5.2 Security Requirements
- All database read and write operations shall strictly enforce Firestore Security Rules with no unauthorized data leaks.
- Passwords and authentication tokens shall never be logged or transmitted in plain text.
- PII (phone numbers, financial balances) shall only be visible to authenticated, authorized roles.
- Cross-tenant data isolation: schools cannot view or alter another school's documents.

### 5.3 Reliability & Availability
- The system shall function gracefully during internet dropouts via service workers and client-side storage.
- All failed financial transactions shall roll back atomically without partial writes.

---

*End of Software Requirements Specification.*
