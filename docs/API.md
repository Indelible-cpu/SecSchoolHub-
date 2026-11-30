# API Specification & Reference
## SecSchoolHub — Companion Microservices & Backend REST API

**Document Version:** 1.0.0  
**Date:** 2026-11-30  
**Base URL:** `http://localhost:3000/api` (Production: `https://<DOMAIN>/api`)  
**Format:** RESTful JSON over HTTPS  
**Authentication:** HTTP Authorization Header: `Bearer <FIREBASE_ID_TOKEN>`  

---

## 1. Authentication & Security Specification

All endpoints under `/api` (excluding `/healthz` and `/api/health`) require an authenticated Firebase JSON Web Token (JWT) passed in the `Authorization` HTTP header:

```http
Authorization: Bearer <FIREBASE_ID_TOKEN>
```

### 1.1 Token Validation Middleware (`requireFirebaseAuth`)
The server validates:
1. The cryptographic signature using Google's public JSON Web Key Sets (JWKS).
2. That the token is not expired (`exp > currentTime`).
3. That the user's email address is verified (`email_verified == true`).
4. Extracts user identity (`req.user.uid`, `req.user.email`) and role claims.

### 1.2 Standard HTTP Status Codes
| HTTP Status | Meaning | Typical Trigger |
|---|---|---|
| **200 OK** | Request succeeded | Successful GET, PUT, or POST action |
| **201 Created** | Resource created | Successful registration or snapshot generation |
| **400 Bad Request** | Invalid payload | Missing required fields, schema validation failure, bot honeypot filled |
| **401 Unauthorized** | Missing/Invalid Token | Bearer token missing, expired, or signature mismatch |
| **403 Forbidden** | Insufficient Permissions | Role restricted (e.g. non-admin accessing backup delete) or GPS off-campus |
| **404 Not Found** | Resource Missing | Non-existent book ISBN or user document |
| **500 Internal Error** | Server Error | Unhandled upstream gateway failure |

---

## 2. Health & Diagnostic Endpoints

### 2.1 Service Health Probe
- **Method:** `GET`
- **Path:** `/api/health` or `/healthz`
- **Auth Required:** None (Public)
- **Response (200 OK):**
  ```json
  {
    "status": "ok",
    "timestamp": "2026-11-30T18:45:00.000Z",
    "uptime": 14285.4
  }
  ```

---

## 3. Communication & Public Endpoints

### 3.1 Inbound Contact Inquiry
Handles public or prospective student/parent inquiries with anti-bot honeypot validation.
- **Method:** `POST`
- **Path:** `/api/contact`
- **Auth Required:** None (Protected by honeypot & IP rate-limiter)
- **Request Headers:** `Content-Type: application/json`
- **Request Schema:**
  ```json
  {
    "name": "Chikondi Phiri",
    "email": "chikondi.phiri@example.mw",
    "phone": "+265991234567",
    "subject": "Form 1 Admission Inquiry for 2027",
    "message": "Please send admission requirements and fee structure.",
    "website_hp": ""
  }
  ```
  *(Note: `website_hp` is the hidden honeypot. If populated by an automated bot, the request is rejected with 400).*
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Inquiry submitted successfully. Our admissions team will respond shortly."
  }
  ```
- **Curl Example:**
  ```bash
  curl -X POST https://portal.secschool.mw/api/contact \
    -H "Content-Type: application/json" \
    -d '{
      "name": "Chikondi Phiri",
      "email": "chikondi.phiri@example.mw",
      "phone": "+265991234567",
      "subject": "Form 1 Admission",
      "message": "Please send prospectus.",
      "website_hp": ""
    }'
  ```

### 3.2 Newsletter & School Circular Subscription
Registers parent emails to the school circular mailing list.
- **Method:** `POST`
- **Path:** `/api/newsletter`
- **Auth Required:** None
- **Request Schema:**
  ```json
  {
    "email": "parent@example.mw",
    "studentAdmissionNumber": "SH-2026-0042",
    "website_hp": ""
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Subscribed to circular updates."
  }
  ```

---

## 4. SMS Communication Gateway APIs

### 4.1 Check SMS Gateway Status
- **Method:** `GET`
- **Path:** `/api/sms/status`
- **Auth Required:** None
- **Response (200 OK):**
  ```json
  {
    "configured": true,
    "provider": "africastalking",
    "senderId": "SECSCHOOL",
    "sandbox": false
  }
  ```

### 4.2 Dispatch Transactional or Bulk SMS
- **Method:** `POST`
- **Path:** `/api/sms/send`
- **Auth Required:** Bearer Token (`role in ['admin', 'bursar']`)
- **Request Schema:**
  ```json
  {
    "recipients": ["+265991234567", "+265882345678"],
    "message": "Dear Parent, received MWK 75,000 for Chimwemwe Banda. Outstanding Balance: MWK 15,000.",
    "schoolId": "mw-sec-04"
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "dispatchedCount": 2,
    "failedCount": 0,
    "provider": "africastalking",
    "messageIds": ["ATX-892147", "ATX-892148"]
  }
  ```
- **Curl Example:**
  ```bash
  curl -X POST http://localhost:3000/api/sms/send \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer <FIREBASE_ID_TOKEN>" \
    -d '{
      "recipients": ["+265991234567"],
      "message": "Term 2 report cards are published to the student portal.",
      "schoolId": "mw-sec-04"
    }'
  ```

---

## 5. Library Multimodal & AI APIs

### 5.1 Scan Book Cover with Google Gemini AI
- **Method:** `POST`
- **Path:** `/api/library/scan-cover`
- **Auth Required:** Bearer Token
- **Request Schema:**
  ```json
  {
    "imageDataUrl": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2w..."
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "title": "Senior Secondary Physical Science",
    "author": "Dr. H. M. Banda & P. Mwale",
    "category": "Sciences",
    "isbn": "9789990812345",
    "summary": "Covers Form 3 and 4 syllabus topics for MSCE physical science.",
    "confidence": 0.96
  }
  ```

### 5.2 Lookup Book by ISBN
- **Method:** `GET`
- **Path:** `/api/library/isbn/:isbn`
- **Auth Required:** Bearer Token
- **Response (200 OK):**
  ```json
  {
    "isbn": "9780199142835",
    "title": "Complete Biology for Cambridge Secondary",
    "author": "Ron Pickering",
    "publisher": "Oxford University Press",
    "publishYear": 2021
  }
  ```

---

## 6. Staff Digital Timebook & Geofencing APIs

### 6.1 Get Server Synchronized Time
Used by client devices to detect local device clock manipulation:
- **Method:** `GET`
- **Path:** `/api/timebook/server-time`
- **Response (200 OK):**
  ```json
  {
    "serverTimeIso": "2026-11-30T07:28:42.124Z",
    "timezone": "Africa/Blantyre",
    "epochMs": 1796023722124
  }
  ```

### 6.2 Request Daily Timebook Verification Challenge
- **Method:** `POST`
- **Path:** `/api/timebook/challenge`
- **Auth Required:** Bearer Token
- **Request Schema:**
  ```json
  {
    "schoolId": "mw-sec-04"
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "nonce": "a7e2b109c48f",
    "expiresAt": "2026-11-30T07:35:00.000Z"
  }
  ```

### 6.3 Verify GPS Check-In
- **Method:** `POST`
- **Path:** `/api/timebook/verify-checkin`
- **Auth Required:** Bearer Token
- **Request Schema:**
  ```json
  {
    "schoolId": "mw-sec-04",
    "latitude": -15.78614,
    "longitude": 35.00582,
    "accuracy": 8.5,
    "challengeNonce": "a7e2b109c48f"
  }
  ```
- **Response (200 OK - Verified On-Premises):**
  ```json
  {
    "verified": true,
    "distanceMeters": 24.3,
    "allowedRadiusMeters": 150.0,
    "checkInTime": "2026-11-30T07:29:15.000Z",
    "status": "ON_TIME"
  }
  ```
- **Response (403 Forbidden - Off-Premises Attempt):**
  ```json
  {
    "verified": false,
    "distanceMeters": 680.5,
    "allowedRadiusMeters": 150.0,
    "error": "Location rejected: Device is 680m away from authorized school campus."
  }
  ```

### 6.4 Register Web Push (VAPID) Subscription
- **Method:** `POST`
- **Path:** `/api/timebook/push/subscribe`
- **Auth Required:** Bearer Token
- **Request Schema:**
  ```json
  {
    "endpoint": "https://fcm.googleapis.com/fcm/send/e1X9...",
    "keys": {
      "p256dh": "BLc9...",
      "auth": "A8k2..."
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

## 7. Database Backup & Admin APIs

### 7.1 Check Cloud Backup Bucket Status
- **Method:** `GET`
- **Path:** `/api/backups/status`
- **Auth Required:** Bearer Token (`role: admin`)
- **Response (200 OK):**
  ```json
  {
    "bucketConfigured": true,
    "bucketName": "secschoolhub-backups",
    "region": "eu-west-2",
    "localVaultCount": 18
  }
  ```

### 7.2 Upload & Sync Snapshot to Cloud Bucket
- **Method:** `POST`
- **Path:** `/api/backups/upload`
- **Auth Required:** Bearer Token (`role: admin`)
- **Request Schema:**
  ```json
  {
    "schoolId": "mw-sec-04",
    "snapshotFilename": "secschoolhub-backup-2026-11-30.json.gz",
    "sha256": "8a7c2e9b04d1ef5b82143098fca4a1d4b68e9821481b498f3b2049e75c6d2891"
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "cloudSynced": true,
    "objectUrl": "s3://secschoolhub-backups/mw-sec-04/secschoolhub-backup-2026-11-30.json.gz"
  }
  ```

---

*SecSchoolHub API Specification — Version 1.0.0*
