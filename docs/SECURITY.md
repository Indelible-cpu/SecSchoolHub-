# Enterprise Security Policy & Threat Model
## SecSchoolHub Security Architecture, RBAC & Compliance Specification

**Document Version:** 1.0.0  
**Effective Date:** 2026-11-30  
**Compliance Standard:** ISO/IEC 27001, OWASP Top 10, Malawi Data Protection Act (2024)  
**Maintained by:** Indelible Technologies Security Engineering  

---

## 1. Executive Summary & Security Philosophy

SecSchoolHub is built upon a **Zero-Trust Security Framework**. Client applications (whether running on laptops, tablets, or mobile phones) are treated as untrusted runtime environments. Every data access, mutation, and aggregation is verified independently at the cloud kernel level via declarative **Cloud Firestore Security Rules**, **Firebase Storage Security Rules**, and server-side **JWT Authentication Middleware**.

### Core Tenets
1. **Global Default Deny**: Every path, document, and storage object is inaccessible by default (`allow read, write: if false;`). Access is granted strictly through explicit, auditable rule declarations.
2. **Principle of Least Privilege (PoLP)**: Users, staff, and students operate with the absolute minimum access required for their function.
3. **Cryptographic Identity Enforcement**: Every mutation requires an authenticated, email-verified user token. Client-forged user IDs, timestamps, or roles are rejected at the database gate.
4. **Atomic Relational Invariants**: Financial ledgers and payment receipts cannot be partially written or created without synchronizing invoices atomically.
5. **Child Privacy & Data Protection**: Student demographic records, academic marks, and parent phone numbers are treated as High-Sensitivity PII (Personally Identifiable Information).

---

## 2. Multi-Tenant Role-Based Access Control (RBAC)

SecSchoolHub enforces a multi-tier authorization hierarchy across school tenants:

```mermaid
graph TD
    User([Authenticated User]) --> IsOwner{Is School Owner?}
    IsOwner -- Yes --> OwnerAccess[Full Administrative Control & Backups]
    IsOwner -- No --> StaffBinding{Active StaffAccess Record?}
    
    StaffBinding -- Head Teacher --> FullAcademic[Full Academic, Fees & Staff Admin]
    StaffBinding -- Deputy Head --> DepPerms[Students, Marks, Attendance; Read-Only Fees]
    StaffBinding -- Form Master --> FMPerms[Class Roster, Attendance, Class Marks Entry]
    StaffBinding -- Subject Teacher --> SubjPerms[Assigned Subject Marks Entry Only]
    StaffBinding -- School Bursar --> BursarPerms[MWK Fees, Payments, Invoices, SMS Alerts]
    StaffBinding -- Librarian --> LibPerms[Physical & Digital Library Catalog & Loans]
    StaffBinding -- None / Student --> StuVerify{Verified Student Link?}
    StuVerify -- Yes --> StuPerms[Strict Read-Only to Own Marks & Own Portal]
    StuVerify -- No --> Deny([403 Access Denied])
```

### 2.1 Granular Permissions Matrix

| Entity / Resource | School Owner | Deputy Head | Form / Subject Teacher | School Bursar | Librarian | Student / Guardian |
|:---|:---:|:---:|:---:|:---:|:---:|:---:|
| **School Settings & Crest** | **Read / Write** | Read Only | Read Only | Read Only | Read Only | Read Only |
| **Staff Roles & Access Keys**| **Read / Write** | No Access | No Access | No Access | No Access | No Access |
| **Student Roster (Demographics)**| **Read / Write** | **Read / Write** | Read Only | Read Only | Read Only | No Access |
| **Continuous Assessments (CA/Exam)**| **Read / Write** | **Read / Write** | **Read / Write (Assigned)** | No Access | No Access | **Read (Own Results)** |
| **Fee Invoices & Payments (MWK)**| **Read / Write** | Read Only | No Access | **Read / Write** | No Access | **Read (Own Balance)** |
| **Parent Mobile Numbers / SMS** | **Read / Write** | View Logs | No Access | **Read / Write** | No Access | No Access |
| **Attendance Roll Call** | **Read / Write** | **Read / Write** | **Read / Write** | No Access | No Access | **Read (Own Record)** |
| **Library Catalog & Loans** | **Read / Write** | Read Only | Read Only | No Access | **Read / Write** | **Read Catalog** |
| **Database Snapshot Backups** | **Read / Write** | No Access | No Access | No Access | No Access | No Access |

---

## 3. STRIDE Threat Model & Mitigations

| Threat Category | Potential Attack Vector | SecSchoolHub Defense & Mitigation |
|:---|:---|:---|
| **Spoofing** | Attacker creates student record using a victim's `ownerId`. | `firestore.rules` enforces `request.resource.data.ownerId == request.auth.uid`. Identity forging returns `PERMISSION_DENIED`. |
| **Tampering** | A student or rogue staff attempts to modify examination marks or alter fee payment totals. | 1. Subject teachers can only update assessments matching their assigned subjects.<br>2. Fee payments are immutable receipts (`update: false`).<br>3. Payment batches enforce `getAfter()` atomic increments on parent invoices. |
| **Repudiation** | Staff member denies clocking in or modifying attendance. | Timebook entries record server-verified UTC timestamps, SHA-256 integrity signatures, and hardware GPS coordinates. |
| **Information Disclosure** | Competitor school or unauthorized party scrapes student lists across tenants. | Multi-tenant partitioning: Every query must explicitly filter by `ownerId == auth.uid` or within the caller's bound `schoolId`. Cross-tenant querying is blocked. |
| **Denial of Service (DoS)** | Attacker floods database with 10 MB strings or corrupt base64 scripts. | Strict payload bounding: Every string enforces `.size() <= MAX` (e.g. names `<= 120` chars, messages `<= 320` chars). Student photos are capped at 160 KB and regex-validated to `^data:image/(png|jpeg|webp);base64,` (blocking executable SVGs and HTML payloads). |
| **Elevation of Privilege**| Staff member assigns themselves "Owner" or writes directly to `/admins`. | `/admins` collection can only be written by hardcoded super-administrators. Staff access bindings can only be authored by `isSchoolOwner(schoolId)`. |

---

## 4. The "Dirty Dozen" Security Invariants

SecSchoolHub's security rules are verified against 12 critical exploit vectors that must all return `PERMISSION_DENIED`:

```text
 1. Unauthenticated Read        --> get(/schools/sch1/students/stu1) with auth = null
 2. Unverified Email Write      --> create /schools/sch1 with auth.token.email_verified = false
 3. Identity Spoofing on Create --> create with ownerId: "victim" when auth.uid = "attacker"
 4. Privilege Escalation        --> create /admins/attacker-uid with { email: "attacker@test.com" }
 5. Ghost / Shadow Injection    --> create /schools/sch1/students/stu1 with unexpected extra fields
 6. Oversized ID Poisoning      --> create /schools/sch1/students/<200-char-string> or illegal chars
 7. Oversized String DoS        --> create with fullName of 500 characters (> 120 limit)
 8. Cross-Tenant List Scraping  --> list /schools/sch1/students without filtering caller's ownerId
 9. Immutable Owner Tampering   --> update /schools/sch1/students/stu1 modifying ownerId or createdAt
10. Client-Forged Timestamp     --> create with createdAt: Timestamp(2020-01-01) instead of request.time
11. Orphaned Fee Payment        --> create fee payment without atomically updating invoice totalPaid
12. Score Range Overflow        --> create assessment with caScore > 40 or totalScore > 100
```

---

## 5. Child Privacy & Data Protection Compliance

SecSchoolHub adheres to international student privacy standards and the **Malawi Data Protection Act (2024)**:

### 5.1 Protection of Minor PII
- **No Third-Party Advertising / Tracking**: Zero third-party trackers, telemetry beacons, or ad networks are integrated into the application.
- **Guardian Contact Isolation**: Parent mobile numbers used for SMS notifications are only accessible to the Bursar and Head Teacher. Teachers, librarians, and other students cannot view contact books.
- **Image Sanitization**: Camera uploads are stripped of EXIF metadata before base64 encoding and strictly restricted to JPEG, PNG, and WebP raster formats.

### 5.2 Session Protection on Shared School Devices
Secondary school environments often share computers in computer labs or staff rooms:
- **Universal Sign-Out**: When signing out, the application purges `sessionStorage`, wipes local student session tokens, and flushes memory.
- **History Navigation Trapping**: Browser history entries are actively overridden (`window.history.pushState`) to prevent accessing protected student or admin dashboards via the browser "Back" button after logout.

---

## 6. Infrastructure & Storage Security

### 6.1 HTTPS & Transport Layer Security
All traffic is encrypted in transit using **TLS 1.3**. Plain HTTP requests are automatically redirected with `HSTS` headers enabled. This is also mandatory for modern browser camera, geolocation, and service worker APIs.

### 6.2 Database Backups & Cryptographic Integrity
- Database snapshots uploaded to `/backups/schools/{schoolId}` enforce:
  - Caller UID matching `resource.metadata.ownerId`.
  - File size restricted between `1 byte` and `50 MB`.
  - Filename confined to `^[a-zA-Z0-9_-]{1,128}\.json$`.
  - Cryptographic **SHA-256** checksum recorded on every snapshot for forensic verification.

---

## 7. Vulnerability Disclosure & Incident Reporting

Indelible Technologies takes system security seriously. If you discover a potential vulnerability or security flaw in SecSchoolHub:

1. **Do not disclose publicly.**
2. Email your findings directly to the Security Engineering Team at:  
   📧 **security@indelible.tech** or **dicksonpetroj1@gmail.com**
3. Include:
   - Detailed description of the exploit or vulnerability.
   - Step-by-step reproduction instructions or Proof-of-Concept (PoC).
   - Expected impact and affected component.
4. **Response SLA**:
   - Initial acknowledgement: **Within 24 hours**.
   - Vulnerability triage & risk score: **Within 48 hours**.
   - Remediation patch deployment: **Within 7 business days** (critical vulnerabilities addressed within 24 hours).

---

*SecSchoolHub Security Specification — Indelible Technologies*
