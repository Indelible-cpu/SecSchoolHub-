# Enterprise Security Policy & Threat Model
## SecSchoolHub — Security Architecture, RBAC & Vulnerability Policy

**Document Version:** 1.1.0  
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
4. **Parameterized Query Enforcement**: All database interactions use strongly-typed NoSQL document references or parameterized SQL queries via Prisma ORM, preventing SQL and NoSQL injection attacks.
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

## 3. Parameterized Query Enforcement & Injection Defense

### 3.1 Cloud Firestore NoSQL Defense
- Firestore queries in SecSchoolHub use strongly-typed SDK references (`collection(db, 'schools', schoolId, 'students')`) rather than dynamic string concatenation.
- Security rules (`firestore.rules`) enforce strict schema validation:
  - Whitelists exact permitted keys (`request.resource.data.keys().hasOnly(...)`).
  - Validates types, bounds, and character lengths on every field.
  - Prevents object prototype pollution and NoSQL operator injection (e.g. `{$gt: ""}`).

### 3.2 PostgreSQL & Prisma ORM Parameterization
- All relational reporting queries use Prisma ORM's parameterized query engine.
- Raw query execution via `$queryRaw` is strictly forbidden unless using tagged template literals (`Prisma.sql` parameterized fragments), preventing SQL injection vulnerabilities.

---

## 4. Bot Protection & Anti-Abuse Controls

Public inquiry endpoints (`/api/contact`, `/api/newsletter`) and student portal login interfaces incorporate multi-layered anti-bot defenses:

1. **Client Honeypot Trap:**
   - Forms include a hidden input field (`website_hp`) hidden via CSS and `tabindex="-1"`.
   - Legitimate human users never populate this field.
   - Any submission containing content in `website_hp` is automatically dropped with `400 Bad Request`.
2. **Rate Limiting:**
   - IP-based rate limiting restricts requests to a maximum of 10 requests per minute per IP on public endpoints.
3. **Timing Analysis:**
   - Submissions occurring in under 800 milliseconds from form load are flagged as automated bot scripts.

---

## 5. Credential Hygiene & Secret Management

- **Zero Secrets in Source Control:** `.gitignore` explicitly excludes `.env`, `.env.local`, `.data/`, and service account JSON files.
- **Environment Isolation:** Development, staging, and production use distinct Firebase projects and separate API keys.
- **Least-Privilege Service Accounts:** GitHub Actions deploy workflows use scoped service account keys with only `Firebase Hosting Admin` permissions.
- **Secret Rotation:** API keys (Gemini, SMS gateways, VAPID push keys) are audited and rotated every 90 days.

---

## 6. The "Dirty Dozen" Security Invariants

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

## 7. Child Privacy & Data Protection Compliance

SecSchoolHub adheres to international student privacy standards and the **Malawi Data Protection Act (2024)**:

### 7.1 Protection of Minor PII
- **No Third-Party Advertising / Tracking**: Zero third-party trackers, telemetry beacons, or ad networks are integrated into the application.
- **Guardian Contact Isolation**: Parent mobile numbers used for SMS notifications are only accessible to the Bursar and Head Teacher. Teachers, librarians, and other students cannot view contact books.
- **Image Sanitization**: Camera uploads are stripped of EXIF metadata before base64 encoding and strictly restricted to JPEG, PNG, and WebP raster formats.

### 7.2 Session Protection on Shared School Devices
Secondary school environments often share computers in computer labs or staff rooms:
- **Universal Sign-Out**: When signing out, the application purges `sessionStorage`, wipes local student session tokens, and flushes memory.
- **History Navigation Trapping**: Browser history entries are actively overridden (`window.history.pushState`) to prevent accessing protected student or admin dashboards via the browser "Back" button after logout.

---

## 8. Private Vulnerability Disclosure Policy

Indelible Technologies takes system security seriously. We welcome responsible disclosure from security researchers and users.

### 8.1 Reporting a Vulnerability
If you discover a security vulnerability in SecSchoolHub:
1. **Do not disclose publicly.**
2. Send an encrypted or confidential email directly to the Security Engineering Team at:  
   📧 **security@indelible.tech** or **dicksonpetroj1@gmail.com**
3. **Include in your report:**
   - Affected component, endpoint, or Firestore rule.
   - Severity assessment (CVSS score or Low/Medium/High/Critical).
   - Step-by-step reproduction instructions or a minimal Proof of Concept (PoC).
   - Detailed explanation of potential impact on student records or school operations.

### 8.2 Response Commitment & SLAs
- **Initial Acknowledgment:** Within **24 hours**.
- **Triage & Reproduction:** Within **48 hours**.
- **Patch Deployment:** Critical security vulnerabilities are patched within **24 hours**; non-critical issues within **7 business days**.
- **Coordinated Disclosure:** We request a 30-day embargo period from report receipt before any public disclosure to allow schools to update their systems.

---

*SecSchoolHub Security Specification — Indelible Technologies*
