# SecSchoolHub — Comprehensive User Manual
## Step-by-Step Operational Guide for School Administrators, Teachers, Bursars, Librarians, and Students

**Version:** 1.0.0  
**Powered by:** Indelible Technologies  

---

## Table of Contents
1. [Introduction & System Overview](#1-introduction--system-overview)
2. [Getting Started & Authentication](#2-getting-started--authentication)
3. [Administrator & Head Teacher Guide](#3-administrator--head-teacher-guide)
4. [Deputy Head & Form Masters Guide](#4-deputy-head--form-masters-guide)
5. [Subject Teachers Guide (Gradebook)](#5-subject-teachers-guide-gradebook)
6. [School Bursar Guide (Fees & Billing)](#6-school-bursar-guide-fees--billing)
7. [School Librarian Guide](#7-school-librarian-guide)
8. [Staff Digital Timebook Guide](#8-staff-digital-timebook-guide)
9. [Student & Parent Portal Guide](#9-student--parent-portal-guide)
10. [Database Backups & Maintenance](#10-database-backups--maintenance)
11. [Frequently Asked Questions (FAQ)](#11-frequently-asked-questions-faq)

---

## 1. Introduction & System Overview

**SecSchoolHub** is a complete, role-based secondary school management portal tailored to Malawian secondary schools (Forms 1 through 4, following the MANEB curriculum standards for JCE and MSCE).

### Key System Capabilities
- Complete student demographic and academic lifecycle management.
- Continuous Assessment (CA1, CA2) and terminal exam grading with automated JCE/MSCE aggregate point calculations.
- Comprehensive fee invoicing and receipt management in Malawi Kwacha (MWK).
- Parent communication via automated and bulk SMS (Africa's Talking / Twilio).
- Daily attendance tracking with calendar heatmaps.
- AI-powered smart library cataloging with book cover recognition and digital reader.
- Geofenced staff timebook with GPS validation.
- Offline-enabled student and parent self-service portal.

---

## 2. Getting Started & Authentication

### 2.1 Accessing the Platform
Open your supported web browser (Google Chrome, Microsoft Edge, Safari, or Mozilla Firefox) and navigate to your school's SecSchoolHub web address.

### 2.2 Unified Sign-In
SecSchoolHub features an intelligent, unified sign-in screen:
1. Click **Sign In** in the top navigation bar.
2. Enter your credentials:
   - **School Staff / Administrators**: Enter your registered institutional email address (e.g., `headteacher@school.mw`) and your secure password.
   - **Students / Guardians**: Enter your school-issued **Registration Code** (e.g., `MW-CSS-0021`) and your **Student PIN or Admission Number** (e.g., `2026/042`).
3. Click **Sign In**. The system automatically recognizes your role and loads the appropriate workspace.

### 2.3 Theme Preference
Click the **Sun / Moon** icon in the header to switch between **Light Mode** and **Dark Mode** at any time.

---

## 3. Administrator & Head Teacher Guide

The Head Teacher / School Owner holds primary governance over the school workspace.

### 3.1 Initial School Setup & Profile Configuration
1. Navigate to **Staff & Settings** in the main sidebar.
2. Under **School Profile**, configure:
   - **School Name**: Official registered name of the institution.
   - **School Code / Center Number**: Official MANEB Center Number (e.g., `MW-042`).
   - **District & Division**: Physical location (e.g., Lilongwe Rural East, Central East Education Division).
   - **School Logo / Crest**: Upload official school badge for report cards.
   - **Head Teacher Signature**: Upload digital signature for official documents.

### 3.2 Managing Staff & Role Assignments
1. In the **Staff & Settings** module, click **Add Staff Member**.
2. Enter the teacher's full name, email address, national ID, phone number, and assign one of the following roles:
   - **Deputy Head Teacher**: Comprehensive academic & disciplinary permissions.
   - **Form Master / Class Teacher**: Class oversight, report card remarks, and attendance.
   - **Subject Teacher**: Score entry for specific assigned subjects.
   - **School Bursar**: Dedicated financial billing and payment collection.
   - **Librarian**: Cataloging, book circulation, and digital library.
3. The staff member will receive an activation email to set their login password.

---

## 4. Deputy Head & Form Masters Guide

### 4.1 Enrolling New Students
1. Open the **Students** module from the left sidebar.
2. Click **+ Add Student** to open the registration dialog:
   - Enter **Full Name**, **Admission Number**, **Gender**, and **Date of Birth**.
   - Select **Form Level** (Form 1, 2, 3, or 4) and **Stream / Class** (e.g., Form 2 South).
   - Enter **Guardian Name** and **Primary Mobile Phone** (in international format `+265...`).
3. Click **Take Photo** to capture the student's portrait using the camera, or upload an existing image.
4. Click **Save Student Record**.

### 4.2 Bulk Student Import (CSV)
1. In the **Students** module, click **Import CSV**.
2. Download the provided CSV template.
3. Populate the spreadsheet with student records and save as `.csv`.
4. Drag and drop the CSV file into the importer, verify the column mapping preview, and click **Process Import**.

### 4.3 Daily Attendance Register
1. Click **Attendance** from the sidebar.
2. Select your **Form**, **Stream**, and today's date.
3. Mark attendance status for each student:
   - **Present (P)** — Green
   - **Absent (A)** — Red
   - **Late (L)** — Amber
   - **Excused (E)** — Blue
4. Click **Submit Attendance Register**. The system immediately recalculates monthly attendance rates and updates the **Attendance Heatmap**.

---

## 5. Subject Teachers Guide (Gradebook)

### 5.1 Entering Marks & Continuous Assessment
1. Open the **Marks & Gradebook** module.
2. Select the **Academic Year**, **Term** (Term 1, 2, or 3), **Form**, **Stream**, and your **Subject**.
3. Enter scores directly into the interactive grade table:
   - **CA1 (Continuous Assessment 1)**: Max 20 marks.
   - **CA2 (Continuous Assessment 2)**: Max 20 marks.
   - **Exam (End-of-Term Examination)**: Max 60 marks.
4. The system dynamically computes the **Total Score** (100%) and awards the official MANEB Grade Point:
   - `Points 1 & 2`: Distinction
   - `Points 3, 4, 5, 6`: Credit
   - `Points 7 & 8`: Pass
   - `Point 9`: Fail
5. Marks save automatically with real-time cloud synchronization.

### 5.2 Generating Student Terminal Report Cards
1. From the Gradebook, click **Export Report Cards**.
2. Choose to generate:
   - **Single Student Report**: Search student by name or admission number.
   - **Entire Class Batch**: Generates a unified, print-ready PDF containing report cards for every student in the stream.
3. Review the PDF preview, verifying class ranking, subject teacher comments, attendance record, and head teacher sign-off, then click **Download / Print**.

---

## 6. School Bursar Guide (Fees & Billing)

### 6.1 Setting Up Term Fee Structures
1. Open the **Fees & Bursar** module.
2. Click **Fee Configuration** to define fee line items in Malawi Kwacha (MWK):
   - Tuition Fee
   - Boarding / Catering Fee
   - PTA / School Development Levy
   - Science Lab & Computer Fee
   - Examination Fee (Forms 2 & 4)

### 6.2 Generating Term Invoices
1. Click **Generate Batch Invoices**.
2. Select the target Form(s) and Term.
3. The system creates billing invoices with unique invoice numbers and calculates opening balances including any carried-over arrears.

### 6.3 Recording Payments & Issuing Receipts
1. In the fee ledger, locate the student by typing their name or admission number.
2. Click **Record Payment**:
   - Enter **Amount Paid (MWK)**.
   - Select **Payment Method**: Cash, National Bank, Standard Bank, Airtel Money, or TNM Mpamba.
   - Enter **Bank Deposit Slip / Transaction Reference**.
3. Click **Confirm Payment**.
4. The system atomically logs the payment, deducts the amount from the student's balance, and opens the **Printable Receipt**.
5. If SMS notifications are enabled, a confirmation SMS is automatically dispatched to the guardian's phone.

### 6.4 Sending Fee Reminder SMS
1. In the Bursar dashboard, click **SMS Fee Reminders**.
2. Select students with outstanding balances over a specified threshold (e.g., balance > MWK 20,000).
3. Review the automated template preview and click **Send Reminders**.

---

## 7. School Librarian Guide

### 7.1 Cataloging Books with AI Cover Scanner
1. Open the **School Library** module.
2. Click **+ Add Book**.
3. Click **Scan Cover with AI**:
   - Hold the book's front cover in front of your device camera.
   - Click **Capture**.
   - Google Gemini AI vision analyzes the cover image and automatically fills in the **Book Title**, **Author**, **Subject Category**, and a brief **Synopsis**.
4. Enter the **ISBN**, **Copies Available**, and **Shelf Location** (e.g., `Shelf B-3`).
5. Click **Save to Catalog**.

### 7.2 Book Checkouts & Returns (Barcode & QR)
1. Click **Circulation / Loan Desk**.
2. Select **Check Out Book**:
   - Scan or select the **Student's ID Card**.
   - Scan the **Book's ISBN / QR Code**.
   - The system sets a default loan duration (14 days) and records the transaction.
3. For returns, click **Return Book** and scan the book code to clear the student's loan ledger.

### 7.3 Managing the Digital E-Library
1. Click **Digital Resources** tab.
2. Upload digital syllabi, revision modules, or past examination papers (PDF or DOCX).
3. Students and teachers can read resources directly inside the browser using the integrated **Online Reader**.

---

## 8. Staff Digital Timebook Guide

### 8.1 Clocking In / Out with GPS
1. Upon arriving at the school campus, open SecSchoolHub on your mobile phone or laptop.
2. Navigate to **Staff Timebook**.
3. Click **Clock In**:
   - The browser prompts for location permission (`Allow Location Access`).
   - The system checks your GPS coordinates against the school's configured campus geofence.
   - If within range, your arrival time is recorded with a green confirmation badge.
4. When leaving campus at the end of the school day, return to the page and click **Clock Out**.

---

## 9. Student & Parent Portal Guide

### 9.1 Logging into the Student Portal
1. On the SecSchoolHub homepage, click **Sign In**.
2. Enter:
   - **School Registration Code**: Provided by your school administrator (e.g., `MW-CSS-0104`).
   - **Password / PIN**: Default is your student Admission Number (e.g., `2026/015`).
3. Click **Access Portal**.

### 9.2 Portal Features
- **My Academic Results**: View current and historical term report cards, subject breakdowns, class position, and teacher remarks.
- **My Fee Statement**: Check current term invoice amount, total payments made, receipts, and outstanding balance in MWK.
- **Attendance Record**: View your attendance percentage and term attendance history.
- **Offline Mode**: After opening your portal once, your results and statements are securely cached on your device. You can reopen the portal even without internet connection!

---

## 10. Database Backups & Maintenance

### 10.1 Running a Full School Snapshot
*(Available only to the School Owner / Head Teacher)*
1. Go to **Staff & Settings** -> **Database Backups**.
2. Click **Create Snapshot Backup Now**.
3. The system bundles student records, marks, fee ledgers, and audit logs into an encrypted, SHA-256 hashed archive.
4. You can download the snapshot file to an external hard drive or sync it directly to an off-site cloud storage bucket (AWS S3 or Google Cloud Storage).

---

## 11. Frequently Asked Questions (FAQ)

**Q1: What happens if the internet goes down during class attendance or exam entry?**  
A: SecSchoolHub is designed with offline resilience. Attendance and marks remain active in your session. Once network connectivity resumes, the client syncs all pending updates to the cloud database.

**Q2: Can subject teachers see student fee balances or parent phone numbers?**  
A: No. Role-Based Access Control strictly isolates financial ledgers and sensitive guardian contact information to the School Bursar and Head Teacher.

**Q3: How do we change a student's portal PIN if they forget it?**  
A: The Head Teacher or Form Master can open the student's profile under **Students** and click **Reset Portal PIN**.

**Q4: Can report cards be exported in bulk for the whole school?**  
A: Yes. In the Gradebook, choose **Export Batch Report Cards** and select **All Streams** to generate one collated PDF for the entire school or term.

---

*SecSchoolHub User Manual — Indelible Technologies*
