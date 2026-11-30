# Database Operations & Architecture
## SecSchoolHub — Data Storage, Schemas, Migrations & Backup Runbook

**Document Version:** 1.0.0  
**Date:** 2026-11-30  
**Primary Database:** Google Cloud Firestore (Real-Time NoSQL Document Store)  
**Relational Reporting & Export Layer:** PostgreSQL with Prisma ORM  
**Backup Vault:** Local Encrypted Storage & S3/GCS Cloud Bucket Sync (`server/backupBucket.ts`)  

---

## 1. Database Architecture Overview

SecSchoolHub operates a dual-tier data architecture engineered for high availability, offline edge persistence, real-time client sync, and relational institutional auditing:

```mermaid
graph TD
    Client[React 19 PWA Client] -->|Realtime SDK & Offline IndexedDB| Firestore[(Cloud Firestore NoSQL)]
    Client -->|REST API| ExpressAPI[Express Server /server.ts]
    ExpressAPI -->|Snapshot Export / Restore| Vault[(Local Vault .data/backups/)]
    ExpressAPI -->|S3 / GCS Sync| CloudBucket[(S3 / GCS Cloud Bucket)]
    ExpressAPI -.->|ETL / Relational Sync| Postgres[(PostgreSQL Database)]
    Postgres --> Prisma[Prisma ORM & Studio]
```

### 1.1 Cloud Firestore Primary Schema & Collections

All primary operational documents are stored hierarchically within Cloud Firestore:

```
schools/{schoolId}
├── metadata: { name, registrationNumber, geofence, academicYear, activeTerm }
├── students/{studentId}
│   ├── admissionNumber: String
│   ├── fullName: String
│   ├── gender: "MALE" | "FEMALE"
│   ├── formLevel: 1 | 2 | 3 | 4
│   ├── stream: String
│   ├── guardianPhone: String
│   ├── photoUrl: String (Base64 / URL <= 160KB)
│   └── portalPin: String
├── grades/{gradeId}
│   ├── studentId: String
│   ├── subject: String
│   ├── ca1: Number (0-20)
│   ├── ca2: Number (0-20)
│   ├── exam: Number (0-60)
│   ├── total: Number (0-100)
│   └── manebPoint: Integer (1-9)
├── invoices/{invoiceId}
│   ├── invoiceNumber: String
│   ├── studentId: String
│   ├── term: 1 | 2 | 3
│   ├── totalAmount: Number (MWK)
│   ├── totalPaid: Number (MWK)
│   └── balance: Number (MWK)
├── receipts/{receiptId}
│   ├── receiptNumber: String
│   ├── invoiceId: String
│   ├── amount: Number
│   ├── paymentMethod: "CASH" | "BANK_DEPOSIT" | "AIRTEL_MONEY" | "TNM_MPAMBA"
│   └── receivedBy: String
├── attendance/{attendanceId}
│   ├── date: "YYYY-MM-DD"
│   ├── formLevel: 1 | 2 | 3 | 4
│   └── records: Array<{ studentId, status: "P" | "A" | "L" }>
├── books/{bookId}
│   ├── isbn: String
│   ├── title: String
│   ├── author: String
│   ├── category: String
│   ├── totalCopies: Integer
│   └── availableCopies: Integer
└── timebook/{timebookId}
    ├── userId: String
    ├── date: "YYYY-MM-DD"
    ├── checkInTime: ISO Timestamp
    ├── checkInGps: { lat, lng, distanceMeters, verified }
    └── checkOutTime: ISO Timestamp
```

### 1.2 Firestore Composite Indexes
To ensure sub-100ms query performance, the following composite indexes are configured in `firestore.indexes.json`:
- `students`: `formLevel` (ASC) + `stream` (ASC) + `fullName` (ASC)
- `grades`: `formLevel` (ASC) + `term` (ASC) + `subject` (ASC) + `total` (DESC)
- `invoices`: `studentId` (ASC) + `term` (ASC) + `status` (ASC)
- `attendance`: `date` (DESC) + `formLevel` (ASC) + `stream` (ASC)
- `timebook`: `userId` (ASC) + `date` (DESC)

---

## 2. PostgreSQL & Prisma ORM Architecture (Relational Layer)

For institutions requiring external SQL reporting, national statistical returns, and BI data warehousing, SecSchoolHub provides an integrated PostgreSQL export and reporting schema managed via Prisma ORM.

### 2.1 Connection Pooling: POSTGRES_URL vs DIRECT_URL
Modern cloud PostgreSQL deployments (such as Supabase, Neon, or AWS RDS with PgBouncer) utilize connection pooling to prevent connection exhaustion. SecSchoolHub utilizes two distinct environment variables:

| Environment Variable | Connection Type | Port | Usage & Scope |
|---|---|---|---|
| `POSTGRES_URL` | Pooled Connection (PgBouncer Transaction Mode) | 6543 / Pooler | Used by application runtime, queries, and serverless lambdas. Does not support session-level prepared statements. |
| `DIRECT_URL` | Direct TCP Socket Connection | 5432 / Direct | Mandatory for Prisma CLI commands: `prisma migrate`, schema pushes, and `prisma studio`. |

#### Example `.env` Configuration:
```env
# Transaction-mode pooled URL for application runtime
POSTGRES_URL="postgresql://secschool_user:SecretPass123@aws-0-eu-west-2.pooler.supabase.com:6543/secschoolhub?pgbouncer=true"

# Direct connection for Prisma CLI migrations & DDL operations
DIRECT_URL="postgresql://secschool_user:SecretPass123@aws-0-eu-west-2.supabase.com:5432/secschoolhub"
```

### 2.2 Prisma Schema Definition (`schema.prisma`)
```prisma
datasource db {
  provider  = "postgresql"
  url       = env("POSTGRES_URL")
  directUrl = env("DIRECT_URL")
}

generator client {
  provider = "prisma-client-js"
}

model School {
  id                 String    @id @default(uuid())
  name               String
  registrationNumber String    @unique
  latitude           Float
  longitude          Float
  radiusMeters       Float     @default(150.0)
  createdAt          DateTime  @default(now())
  updatedAt          DateTime  @updatedAt
  students           Student[]
  staff              Staff[]
}

model Student {
  id              String         @id @default(uuid())
  schoolId        String
  school          School         @relation(fields: [schoolId], references: [id], onDelete: Cascade)
  admissionNumber String         @unique
  fullName        String
  gender          String
  formLevel       Int
  stream          String
  guardianName    String
  guardianPhone   String
  photoUrl        String?
  portalPin       String
  grades          GradeRecord[]
  invoices        FeeInvoice[]
  attendance      AttendanceEntry[]
  createdAt       DateTime       @default(now())

  @@index([schoolId, formLevel, stream])
}

model GradeRecord {
  id         String   @id @default(uuid())
  studentId  String
  student    Student  @relation(fields: [studentId], references: [id], onDelete: Cascade)
  subject    String
  term       Int
  ca1        Float?
  ca2        Float?
  exam       Float?
  total      Float
  manebPoint Int
  createdAt  DateTime @default(now())

  @@index([studentId, term])
}

model FeeInvoice {
  id            String       @id @default(uuid())
  studentId     String
  student       Student      @relation(fields: [studentId], references: [id], onDelete: Cascade)
  invoiceNumber String       @unique
  term          Int
  totalAmount   Decimal      @db.Decimal(12, 2)
  totalPaid     Decimal      @db.Decimal(12, 2) @default(0.00)
  balance       Decimal      @db.Decimal(12, 2)
  status        String       @default("UNPAID")
  receipts      FeeReceipt[]
  createdAt     DateTime     @default(now())
}

model FeeReceipt {
  id            String     @id @default(uuid())
  invoiceId     String
  invoice       FeeInvoice @relation(fields: [invoiceId], references: [id], onDelete: Cascade)
  receiptNumber String     @unique
  amount        Decimal    @db.Decimal(12, 2)
  paymentMethod String
  receivedBy    String
  createdAt     DateTime   @default(now())
}
```

### 2.3 Migration Workflows
When modifying schema models:

```bash
# Generate a new migration in development
npx prisma migrate dev --name init_school_models

# Apply pending migrations to production environment
npx prisma migrate deploy

# Generate latest TypeScript types for Prisma Client
npx prisma generate
```

### 2.4 Visual Inspection via Prisma Studio
To launch an interactive browser interface for inspecting and editing database records:

```bash
npx prisma studio
# Opens at http://localhost:5555
```

---

## 3. Backup & Restore Runbook

### 3.1 Automated Snapshot Architecture (`server/backupBucket.ts`)
The SecSchoolHub backup engine creates full atomic snapshots of all active school collections.

#### Local Encrypted Vault Storage:
- Backups are written to `.data/backups/secschoolhub-backup-YYYY-MM-DD-HHmmss.json.gz`.
- A matching `.meta.json` file records:
  - Document counts per collection.
  - Timestamp and user identifier who triggered the backup.
  - Cryptographic **SHA-256 Checksum** for tamper verification.

#### S3 / Google Cloud Storage Cloud Bucket Sync:
When `BACKUP_BUCKET_NAME` is configured in `.env`, the backup engine automatically streams the archive to remote object storage using XML HMAC / S3 endpoints:
```typescript
// Configured via server/backupBucket.ts
import { uploadBackupToBucket } from './server/backupBucket';
```

### 3.2 Executing an On-Demand Backup via API
```bash
curl -X POST http://localhost:3000/api/backups/create \
  -H "Authorization: Bearer <ADMIN_ID_TOKEN>"
```

**Response (200 OK):**
```json
{
  "success": true,
  "filename": "secschoolhub-backup-2026-11-30.json.gz",
  "sha256": "8a7c2e9b04d1ef5b82143098fca4a1d4b68e9821481b498f3b2049e75c6d2891",
  "documentCount": 3842,
  "cloudSynced": true,
  "sizeBytes": 1492084
}
```

### 3.3 Restoring Firestore from Snapshot
To restore data from an existing snapshot archive:
1. Stop the application server to prevent concurrent writes:
   ```bash
   pkill -f "tsx server.ts"
   ```
2. Run the restore CLI command:
   ```bash
   npx tsx server/restoreSnapshot.ts --file .data/backups/secschoolhub-backup-2026-11-30.json.gz
   ```
3. The script verifies the SHA-256 checksum against metadata before executing batch commits into Cloud Firestore.
4. Restart application server.

### 3.4 PostgreSQL Backup & Restore (pg_dump / pg_restore)
For deployments utilizing the PostgreSQL reporting database:

#### Backup (pg_dump):
```bash
# Create custom-format compressed backup
pg_dump -U secschool_user -h aws-0-eu-west-2.supabase.com -p 5432 -d secschoolhub -F c -b -v -f secschoolhub_db_backup.dump

# Or plain text SQL script
pg_dump -U secschool_user -h aws-0-eu-west-2.supabase.com -p 5432 -d secschoolhub > secschoolhub_dump.sql
```

#### Restore (pg_restore):
```bash
# Restore custom-format dump with clean overwrite
pg_restore -U secschool_user -h aws-0-eu-west-2.supabase.com -p 5432 -d secschoolhub --clean --if-exists -v secschoolhub_db_backup.dump
```

---

## 4. Maintenance & Data Retention Schedule

| Maintenance Task | Frequency | Automated / Manual | Retention Period |
|---|---|---|---|
| **Firestore Snapshot** | Daily at 02:00 CAT | Automated (`cron`) | 90 Days in Cloud Bucket |
| **Integrity Hash Audit** | Weekly on Sunday | Automated | Permanent Logs |
| **Local Vault Pruning** | Monthly (1st of month) | Automated (`backupBucket.ts`) | Keep last 30 daily snapshots |
| **PostgreSQL Full Dump** | Weekly | Automated script | 365 Days archive |
| **Disaster Recovery Drill** | Bi-annually | Manual runbook test | Documented in RCA logs |

---

*SecSchoolHub Database Operations & Architecture — Version 1.0.0*
