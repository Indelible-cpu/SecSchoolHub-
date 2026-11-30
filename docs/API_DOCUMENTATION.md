# Backend API Documentation
## SecSchoolHub Companion Microservices API

**Document Version:** 1.0.0  
**Base URL:** `http://localhost:3000/api` (or configured `APP_URL/api`)  
**Powered by:** Indelible Technologies  

---

## 1. Authentication & Security

All API endpoints (except public health checks and status probes) require an authenticated Firebase ID token passed in the `Authorization` HTTP header:

```http
Authorization: Bearer <FIREBASE_ID_TOKEN>
```

### Authorization Flow
1. The client signs in via Firebase Authentication and retrieves the current user's ID token (`await user.getIdToken()`).
2. The client attaches the token as a Bearer token in the request header.
3. The server middleware (`requireFirebaseAuth`) validates the token's cryptographic signature, checks that the user's email is verified (`email_verified == true`), and attaches `req.user` (`uid`, `email`) to the request context.
4. Requests lacking valid credentials return `401 Unauthorized` or `403 Forbidden`.

---

## 2. Library & Multimodal Vision APIs

### 2.1 Scan Book Cover with Gemini AI
Extracts book metadata (title, author, subject category, summary) from a captured book cover image using Google Gemini Multimodal Vision.

- **Method:** `POST`
- **Endpoint:** `/api/library/scan-cover`
- **Headers:** `Content-Type: application/json`, `Authorization: Bearer <TOKEN>`
- **Request Body:**
  ```json
  {
    "imageDataUrl": "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "book": {
      "title": "Strangers in a Strange Land: An Introduction to African Literature",
      "author": "Dr. T. Banda",
      "category": "English Literature",
      "isbn": "9789990801234",
      "description": "Comprehensive analysis of secondary school African prose."
    }
  }
  ```

### 2.2 Lookup Book by ISBN
Queries Open Library and Google Books databases to retrieve book details by normalized ISBN-10 or ISBN-13.

- **Method:** `GET`
- **Endpoint:** `/api/library/isbn/:isbn`
- **Headers:** `Authorization: Bearer <TOKEN>`
- **Response (200 OK):**
  ```json
  {
    "found": true,
    "book": {
      "title": "Secondary School Mathematics Form 3",
      "author": "Malawi Institute of Education (MIE)",
      "publisher": "Dzuka Publishing",
      "year": 2024,
      "isbn": "9789990812345"
    }
  }
  ```

---

## 3. SMS Gateway & Messaging APIs

### 3.1 Get SMS Gateway Status
Returns the currently configured SMS provider (`africastalking`, `twilio`, or `sandbox`).

- **Method:** `GET`
- **Endpoint:** `/api/sms/status`
- **Headers:** `Authorization: Bearer <TOKEN>`
- **Response (200 OK):**
  ```json
  {
    "configured": true,
    "provider": "africastalking",
    "providerLabel": "Africa's Talking"
  }
  ```

### 3.2 Send Transactional SMS
Dispatches a single SMS message (e.g. fee receipt notification or fee invoice alert).

- **Method:** `POST`
- **Endpoint:** `/api/sms/send`
- **Headers:** `Content-Type: application/json`, `Authorization: Bearer <TOKEN>`
- **Request Body:**
  ```json
  {
    "to": "+265991234567",
    "message": "Dear Guardian, receipt MWK 45,000 recorded for John Phiri (Form 2S). Outstanding balance: MWK 15,000. Thank you - SecSchoolHub.",
    "type": "fee_payment",
    "studentId": "stu_01",
    "invoiceId": "inv_2026_01"
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "messageId": "AT_MSG_90214812",
    "status": "delivered",
    "mode": "live"
  }
  ```

### 3.3 Bulk SMS Broadcast
Broadcasts notifications to a list of guardian phone numbers.

- **Method:** `POST`
- **Endpoint:** `/api/sms/broadcast`
- **Headers:** `Content-Type: application/json`, `Authorization: Bearer <TOKEN>`
- **Request Body:**
  ```json
  {
    "recipients": ["+265991234567", "+265888765432"],
    "message": "Notice: School closes for midterm on Friday 20th Oct at 12:00 PM. All students to resume on Tuesday.",
    "schoolId": "sch_01"
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "totalSent": 2,
    "totalFailed": 0,
    "mode": "live"
  }
  ```

---

## 4. Staff Timebook & Geofence APIs

### 4.1 Validate Coordinates & Clock In / Out
Verifies device GPS coordinates against the school campus geofence and logs attendance.

- **Method:** `POST`
- **Endpoint:** `/api/timebook/clock`
- **Headers:** `Content-Type: application/json`, `Authorization: Bearer <TOKEN>`
- **Request Body:**
  ```json
  {
    "schoolId": "sch_01",
    "teacherId": "tea_04",
    "action": "clock_in",
    "latitude": -13.9833,
    "longitude": 33.7833,
    "accuracy": 12.5
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "withinGeofence": true,
    "distanceMeters": 42.1,
    "timestamp": "2026-11-30T07:28:15.000Z",
    "status": "Present (On-Time)"
  }
  ```

### 4.2 Register Web Push Subscription
Registers browser VAPID push token to receive clock-in and schedule reminders.

- **Method:** `POST`
- **Endpoint:** `/api/timebook/subscribe-push`
- **Headers:** `Content-Type: application/json`, `Authorization: Bearer <TOKEN>`
- **Request Body:**
  ```json
  {
    "schoolId": "sch_01",
    "teacherId": "tea_04",
    "subscription": {
      "endpoint": "https://fcm.googleapis.com/fcm/send/...",
      "keys": {
        "p256dh": "BNc...",
        "auth": "A8s..."
      }
    }
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "subscribed": true
  }
  ```

---

## 5. Database Backup & Vault APIs

### 5.1 Upload School Snapshot to Vault / Cloud Bucket
Uploads an encrypted JSON snapshot to the configured storage bucket (S3/GCS or local secure vault).

- **Method:** `POST`
- **Endpoint:** `/api/backup/upload`
- **Headers:** `Content-Type: application/json`, `Authorization: Bearer <TOKEN>`
- **Request Body:**
  ```json
  {
    "schoolId": "sch_01",
    "snapshot": {
      "metadata": { "schoolName": "Chichiri Secondary School", "version": "1.0" },
      "students": [...],
      "assessments": [...],
      "invoices": [...]
    }
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "backupId": "backup_sch01_20261130_sha256",
    "checksum": "a8f5c3b8893452410b065ec0902f5a04...",
    "sizeBytes": 482910,
    "storageLocation": "cloud_bucket"
  }
  ```

### 5.2 Get Backup Storage Status
Checks connectivity to the backup storage bucket and returns active snapshot statistics.

- **Method:** `GET`
- **Endpoint:** `/api/backup/status`
- **Headers:** `Authorization: Bearer <TOKEN>`
- **Response (200 OK):**
  ```json
  {
    "available": true,
    "backend": "s3_compatible",
    "bucket": "secschoolhub-backups",
    "region": "eu-west-2"
  }
  ```

---

## 6. HTTP Status & Error Codes

| Status Code | Code / Error Name | Description |
|:---|:---|:---|
| `200 OK` | `SUCCESS` | Request processed successfully. |
| `400 Bad Request` | `INVALID_PAYLOAD` | Missing required fields, schema mismatch, or out-of-range coordinates. |
| `401 Unauthorized` | `AUTH_MISSING` | Missing or expired Firebase ID token. |
| `403 Forbidden` | `PERMISSION_DENIED` | Caller lacks appropriate role for this operation. |
| `404 Not Found` | `NOT_FOUND` | Target resource or document does not exist. |
| `422 Unprocessable`| `GEOFENCE_VIOLATION` | Coordinates fall outside the campus boundary. |
| `500 Internal Error`| `SERVER_ERROR` | Internal server or external gateway exception. |

---

*SecSchoolHub API Reference — Indelible Technologies*
