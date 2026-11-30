# Staff & Admin Operations Handbook
## SecSchoolHub — Secondary School Administrative Runbook

**Document Version:** 1.0.0  
**Target Audience:** School Owners, Head Teachers, Deputy Heads, School Bursars, System Administrators  
**Date:** 2026-11-30  
**Standard:** Internal Operations Manual  

---

## 1. Overview & Operational Principles

SecSchoolHub provides institutional administration tools designed to streamline daily school operations, student enrollment, fee collections, academic grading, and parent communications. This handbook details administrative procedures for school administrators and staff.

### Core Operating Tenets
1. **Role Separation (Least Privilege):** Staff members must only be granted access permissions matching their primary responsibilities (e.g. Bursars handle finance; Teachers enter grades; Librarians manage books).
2. **Student Data Privacy:** Student demographic and financial records are strictly protected. In parent broadcasts, recipient contact numbers and emails must never be publicly exposed to other guardians (enforcing BCC / one-to-one SMS delivery).
3. **Audit Trail Accountability:** Every financial receipt, grade change, attendance roll call, and timebook check-in is stamped with the acting user's ID and timestamp.

```mermaid
graph TD
    Login[Admin / Staff Login] --> RoleCheck{Role Authorization}
    RoleCheck -->|Super Admin| AllModules[Full Administration & Backups]
    RoleCheck -->|Deputy Head| Academics[Students, Attendance, Ranking]
    RoleCheck -->|Bursar| Finance[Invoicing, Receipts, Debtors, SMS]
    RoleCheck -->|Teacher| Gradebook[CA1, CA2, Exams, Roll Call]
    RoleCheck -->|Librarian| Library[Catalog, QR Circulation, Loans]
```

---

## 2. Authentication & Admin Access

### 2.1 Accessing the Admin Console
1. Navigate to the SecSchoolHub portal URL (`https://<domain>/` or `https://<domain>/admin`).
2. Enter your authorized staff email address and secure password.
3. Upon authentication via Firebase Auth, the system loads the user's role profile from Firestore:
   - `admin`: Full unrestricted access across all school operational tabs.
   - `bursar`: Fees, Invoicing, Receipts, Arrears, and Parent SMS notifications.
   - `deputy`: Academic records, nominal rolls, attendance registers, and analytics.
   - `teacher`: Class gradebooks, continuous assessments, and roll call.
   - `librarian`: Book catalog, camera circulation, active loans, and digital reader.

### 2.2 Security Guidelines for Staff Accounts
- **Password Strength:** Passwords must be at least 10 characters with numbers and symbols.
- **Session Timeout:** Browser sessions automatically lock after 30 minutes of inactivity.
- **Shared Terminals:** When accessing the portal on shared library or staffroom computers, staff **MUST** explicitly click **Log Out** before leaving the workstation.

---

## 3. Managing Inbound Leads, Admissions & Enrolment

### 3.1 Inbound Student Registration & Admissions
When a new student is admitted to Form 1 through Form 4:
1. Navigate to the **Student Directory** (`Students` tab in sidebar).
2. Click **+ Register Student**.
3. Complete mandatory demographic fields:
   - **Full Name:** Official birth certificate / primary school leaving name.
   - **Admission Number:** Formatted sequentially (e.g. `SH-2026-0084`).
   - **Gender:** Male / Female.
   - **Form Level:** Form 1, Form 2, Form 3, or Form 4.
   - **Stream/Class:** e.g. Form 1A, Form 1B, Form 2 North.
   - **Guardian Details:** Primary Parent Name and active Mobile Phone number in Malawian E.164 format (`+265XXXXXXXXX`).
4. **Student Portrait Capture:**
   - Tap **Capture with Camera** to take an instant portrait using the device webcam or smartphone camera.
   - Alternatively, tap **Upload Photo** to upload a JPG/PNG. The system automatically validates and scales the image to a lightweight WebP/Base64 string (< 160 KB) to optimize database storage.
5. Click **Save Student Record**.

### 3.2 Bulk CSV Enrolment Import
For bulk admissions at the start of the academic year:
1. Open the **Students** tab and select **Import CSV**.
2. Download the standard CSV template.
3. Populate student records with required column headers: `admissionNumber`, `fullName`, `gender`, `formLevel`, `stream`, `guardianPhone`, `guardianName`.
4. Upload the file; the system runs automatic pre-import validation:
   - Verifies phone numbers contain valid carrier prefixes (`+2659` for Airtel, `+2658` for TNM).
   - Flags duplicate admission numbers.
5. Confirm import to write all student documents in batch.

### 3.3 Enrolment Growth & Retention Monitoring
Administrators can view real-time enrollment distributions:
- **Form-by-Form Headcount:** Total students active in Forms 1 to 4.
- **Gender Balance Ratios:** Male-to-Female ratios per stream.
- **Student Retention Tracker:** Identifies transfers, dropouts, or prolonged absentees.

---

## 4. Communication & Broadcast Dispatching

### 4.1 Parent SMS Notifications
SecSchoolHub connects directly to telecom gateways (Africa's Talking and Twilio) for instant mobile delivery.

#### Transactional Notifications (Automatic):
- **Fee Receipt SMS:** Automatically sent to the guardian's phone number upon logging a fee payment:
  > *"Dear Parent, received MWK 75,000 for Chimwemwe Banda (Form 3A). Receipt #RCP-0921. Current Fee Balance: MWK 15,000. Thank you - SecSchoolHub."*
- **Terminal Report Card SMS:** Notifies parents when term exams are finalized and published to the Student Portal.

#### Bulk SMS Announcements:
1. Open the **Communications / SMS** tab.
2. Choose recipient target:
   - **Whole School:** All registered guardians.
   - **Specific Form:** e.g., All parents of Form 4 MSCE candidates.
   - **Fee Defaulters Only:** Parents whose children have an outstanding fee balance > MWK 0.
3. Compose the message body. Personalized merge tags can be used:
   - `{studentName}`: Student's first name.
   - `{balance}`: Outstanding fee balance in MWK.
   - `{formLevel}`: Form class.
4. Click **Preview & Send**. If operating in Sandbox mode without live gateway keys, the system generates an audit log preview without incurring charges.

### 4.2 Newsletter & Announcement Broadcasts (BCC Privacy)
When dispatching email newsletters or circulars:
- **Strict BCC Rule:** All guardian email addresses must be queued as Blind Carbon Copy (`BCC`). Never disclose parent email lists in `To:` or `CC:` headers to prevent privacy violations under Data Protection regulations.
- **Archiving:** All dispatched broadcast circulars are stored in the institution's communication archive for historic reference.

---

## 5. Academic Administration & Gradebook Management

### 5.1 Setting Term Assessment Windows
The academic term follows three distinct marking phases:
1. **CA1 Window (Weeks 4–5):** Continuous Assessment 1 scores (0–20 marks).
2. **CA2 Window (Weeks 8–9):** Continuous Assessment 2 scores (0–20 marks).
3. **End-of-Term Examination (Weeks 11–12):** Final examination (0–60 marks).

### 5.2 Computing Class Rankings & MSCE Points
1. Navigate to **Gradebook** -> **Term Rankings**.
2. Select Form Level (e.g. Form 4) and Academic Term.
3. Click **Compute Final Ranks**:
   - The engine aggregates scores to a 100% composite.
   - Automatically assigns MANEB Points:
     - 90–100% = 1 (Distinction)
     - 80–89% = 2 (Distinction)
     - 70–79% = 3 (Credit)
     - 60–69% = 4 (Credit)
     - 55–59% = 5 (Credit)
     - 50–54% = 6 (Credit)
     - 45–49% = 7 (Pass)
     - 40–44% = 8 (Pass)
     - 0–39% = 9 (Fail)
   - For Forms 3 & 4, the engine calculates the **MSCE Best 6 Subjects Aggregate** (including English).
4. Click **Export Board of Governors Summary (PDF)** to print executive analytics for school board meetings.

---

## 6. Financial Operations (Bursar Runbook)

### 6.1 Creating Term Invoices
1. At the beginning of each term, navigate to **Fees & Billing**.
2. Click **Generate Term Invoices**.
3. Select Form Level and specify the billing schedule:
   - Tuition Fee: e.g. MWK 65,000
   - Boarding / Feeding (if applicable): e.g. MWK 45,000
   - PTA Levy: e.g. MWK 5,000
4. Confirm batch creation. Invoices are generated for each active student.

### 6.2 Recording Fee Payments & Issuing Receipts
1. Open **Fees** -> **Record Payment**.
2. Search for the student by Admission Number or Name.
3. Select payment channel:
   - `CASH`: Handed directly to the school bursar.
   - `BANK_DEPOSIT`: Direct deposit into school National Bank / Standard Bank account (record bank slip reference).
   - `AIRTEL_MONEY` / `TNM_MPAMBA`: Mobile money transaction reference.
4. Enter amount paid in MWK.
5. Click **Submit & Print Receipt**:
   - An immutable receipt document is created.
   - The invoice balance automatically decrements.
   - An automatic SMS receipt is dispatched to the guardian.

---

## 7. Smart Library Operations

### 7.1 Cataloging New Acquisitions
1. Navigate to **Library**.
2. Click **+ Add Book**.
3. To catalog quickly without typing:
   - Tap **Scan Book Cover with AI**.
   - Hold the textbook cover in front of the device camera.
   - Google Gemini AI vision analyzes the title, author, and subject category, automatically populating the form fields.
4. Enter total number of physical copies and shelf location code (e.g. `Shelf C-2`).
5. Save book record.

### 7.2 Book Checkouts and Returns (Circulation)
1. Open **Library Circulation**.
2. Click **Scan Barcode / QR**.
3. Scan the student's ID card barcode, then scan the book's ISBN/barcode.
4. The system validates whether the student has any overdue books or reached borrowing limits (max 3 books).
5. Click **Confirm Checkout** (standard loan period: 14 days).
6. To return a book, simply scan the book barcode in the **Return** tab.

---

## 8. Staff Digital Timebook & Geofencing

### 8.1 Configuring School GPS Geofence
To prevent off-site clock-ins:
1. Navigate to **Admin Settings** -> **School Profile**.
2. In the **Timebook Geofence** section:
   - Click **Use Current Location** while standing on the school campus, or manually input School Latitude and Longitude.
   - Set **Authorized Radius** (recommended: 150 meters).
3. Save settings.

### 8.2 Daily Timebook Monitoring
1. Administrators can view real-time staff arrival stamps under **Staff Timebook**.
2. Punctuality indicators:
   - **Green Badge:** Verified on-premise check-in before 07:30 AM.
   - **Yellow Badge:** Late check-in (after 07:30 AM).
   - **Red Alert:** Check-in rejected due to off-premise GPS location.
3. Export monthly timebook attendance sheets for payroll audit.

---

## 9. Backup & Disaster Recovery Procedures

### 9.1 Creating an On-Demand Backup Snapshot
1. Navigate to **Settings** -> **Database Backups**.
2. Click **Generate Full Snapshot**.
3. The server exports all collections (`students`, `grades`, `invoices`, `receipts`, `books`, `timebook`), computes a SHA-256 integrity checksum, and stores the encrypted archive in `.data/backups/`.
4. Click **Download Backup (.json)** to store an offline copy on an external encrypted USB drive.

---

*SecSchoolHub Staff & Admin Operations Handbook — Version 1.0.0*
