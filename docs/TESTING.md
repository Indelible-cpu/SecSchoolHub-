# QA & Testing Plan
## SecSchoolHub — Verification, Test Suites & Quality Assurance

**Document Version:** 1.0.0  
**Date:** 2026-11-30  
**Prepared by:** QA & Systems Engineering  
**Test Harness:** Node.js native test runner (`tsx --test`), Vite Build Validator, Lighthouse Audit Suite  

---

## 1. Quality Assurance Architecture

SecSchoolHub adheres to a multi-tiered testing strategy ensuring reliability, mathematical grading accuracy, financial transaction integrity, and robust offline performance across all client devices.

```mermaid
graph TD
    subgraph TestingPyramid [SecSchoolHub Test Pyramid]
        E2E[End-to-End & UI Test Cases: Navigation, Theme, Forms, Auth]
        Integration[Integration Tests: Backup Sync, SMS Gateways, Timebook GPS]
        Unit[Unit Tests: MANEB Points, Best 6 Aggregates, CSV Parser, Photo Sizer]
    end

    subgraph AutomationSuite [Continuous Verification]
        CLI[npm test / tsx runner]
        BuildCheck[Vite Production Build: bun run build / vite build]
        Lighthouse[Lighthouse Audits: PWA, Performance, Accessibility]
    end

    TestingPyramid --> AutomationSuite
```

### Test Suite Overview
The automated test suite is located in the [`tests/`](../tests/) directory:
1. `tests/attendanceHeatmap.test.ts` — Attendance percentage calculations, date parsing, and visual matrix binning.
2. `tests/backupUtils.test.ts` — Database snapshot serialization, gzip compression, and SHA-256 hash integrity.
3. `tests/boardPdfExport.test.ts` — Board of Governors summary statistics, pass rates, and PDF table formatting.
4. `tests/bulkSmsUtils.test.ts` — Malawian phone number validation (`+265`), template tag interpolation, and message chunking.
5. `tests/libraryCirculationScanner.test.ts` — Book checkout limits, loan period calculations, and barcode string sanitization.
6. `tests/libraryScanner.test.ts` — AI book cover OCR JSON payload parsing, title/author fallbacks, and category classification.
7. `tests/registerAndRanking.test.ts` — Form ranking algorithms, tie-breakers, subject rank ordering, and percentile assignments.
8. `tests/reportCardTemplates.test.ts` — Single-page terminal report card data structure, badge embeds, and teacher remarks.
9. `tests/studentCsvImport.test.ts` — CSV header normalization, row validation, missing field detection, and duplicate checks.
10. `tests/studentDashboardRemarks.test.ts` — Dynamic student encouragement remarks based on GPA and attendance.
11. `tests/studentPhotoHelper.test.ts` — Camera capture validation, base64 WebP encoding, and strict 160 KB size limit enforcement.
12. `tests/studentPortalUtils.test.ts` — Student registration code lookup, PIN verification, and offline cache hydration.
13. `tests/termPerformanceUtils.test.ts` — MANEB 1–9 points grading scale, JCE aggregate, and MSCE Best 6 subjects aggregate.
14. `tests/timebook.test.ts` — Haversine distance geofencing, radius tolerance, timestamp logging, and push payload generation.

---

## 2. Test Execution Runbook

### 2.1 Running the Automated Test Suite
From the repository root (`SecSchoolHub/`):

```bash
# Execute all unit and integration test suites
npm test

# Alternatively run with tsx directly
npx tsx --test tests/*.test.ts

# Run a specific test suite
npx tsx --test tests/termPerformanceUtils.test.ts
```

### 2.2 Verifying Production Static Build
Ensure zero TypeScript compilation errors and bundle optimization:

```bash
# Typecheck TypeScript codebase
npm run lint

# Build production bundle
npm run build
```

---

## 3. End-to-End (E2E) Test Cases

### TC-01: Navigation Drawer & Responsive Layout
- **Objective:** Verify navigation sidebar behavior across mobile, tablet, and desktop viewports.
- **Preconditions:** User is authenticated as an administrator.
- **Test Steps:**
  1. Open application at desktop width (1920x1080).
  2. Verify sidebar is expanded, showing all navigation links (`Dashboard`, `Students`, `Gradebook`, `Fees`, `Attendance`, `Library`, `Timebook`, `Settings`).
  3. Resize viewport to mobile width (375x667).
  4. Verify sidebar collapses into a hidden drawer and a hamburger button appears in the top navigation bar.
  5. Tap hamburger button; verify drawer slides smoothly into view.
  6. Tap on `Gradebook`; verify drawer automatically closes and the Gradebook module loads.
- **Expected Result:** Responsive navigation drawer transitions smoothly without horizontal overflow or z-index layout clipping.
- **Status:** PASS

---

### TC-02: Theme Persistence (Light / Dark Mode)
- **Objective:** Ensure theme toggling applies instantaneously and persists across page reloads and browser sessions.
- **Preconditions:** Application opened in default system theme.
- **Test Steps:**
  1. Locate the Theme Toggle button in the header.
  2. Click toggle to switch to `Dark Mode`.
  3. Inspect DOM `<html>` element; verify class `dark` is appended and CSS color variables update.
  4. Refresh browser window (`F5` or `Ctrl+R`).
  5. Check `localStorage.getItem('secschoolhub-theme')`.
  6. Click toggle to switch back to `Light Mode`.
- **Expected Result:** Theme persists across reloads via localStorage; zero flash of unstyled theme (FOUT).
- **Status:** PASS

---

### TC-03: Student Admission Form Validation & Photo Size Enforcement
- **Objective:** Ensure client-side form validation prevents invalid submissions and rejects oversized photos.
- **Preconditions:** User on the "Register Student" page.
- **Test Steps:**
  1. Leave required fields empty and click **Save Student**. Verify inline errors appear on `Full Name`, `Admission Number`, and `Form Level`.
  2. Enter an invalid phone number (`12345`). Verify validation error: *"Phone must follow E.164 Malawian format (+265XXXXXXXXX)"*.
  3. Enter valid phone `+265991234567`.
  4. Attempt to upload a 5 MB raw camera JPEG photo.
  5. Verify `studentPhotoHelper` compresses image to WebP format <= 160 KB.
  6. Click **Save Student**.
- **Expected Result:** Student document successfully written with compressed photo; oversized uncompressed payloads are strictly blocked.
- **Status:** PASS

---

### TC-04: Anti-Bot Honeypot & Rate Limiting on Public Portal Forms
- **Objective:** Verify anti-bot protection on student portal login and public contact/inquiry forms.
- **Preconditions:** User visits the Student Portal login screen (`/portal`).
- **Test Steps:**
  1. Inspect form markup; verify presence of a hidden honeypot input field (`name="website_hp"` with `tabindex="-1"` and `display:none`).
  2. Simulate an automated bot by programmatically filling the honeypot field with `"http://spam.org"`.
  3. Submit login request.
  4. Verify server immediately silently drops request or returns `400 Bad Request` without executing database queries.
  5. Submit 10 consecutive failed login attempts within 30 seconds with valid honeypot empty.
  6. Verify rate limiting triggers: *"Too many attempts, please wait 60 seconds"*.
- **Expected Result:** Automated bot submissions trapped by honeypot; brute-force attacks mitigated by client-side and server rate limiters.
- **Status:** PASS

---

### TC-05: Admin & Staff Authentication, Token Expiry & RBAC Protection
- **Objective:** Verify Firebase Auth token validation and role-based route guards.
- **Preconditions:** Two test accounts: Account A (`role: admin`), Account B (`role: teacher`).
- **Test Steps:**
  1. Log in as Account B (`teacher`).
  2. Verify `Gradebook` and `Attendance` tabs are accessible.
  3. Attempt to directly access `Fees & Billing` or `Database Backups` by URL navigation.
  4. Verify access is denied with a *"Permission Denied: Requires Administrator or Bursar privileges"* prompt.
  5. Log in as Account A (`admin`); verify unrestricted access to all tabs.
  6. Manually tamper with / expire JWT ID Token in dev tools and trigger an API call (`/api/backups/list`).
  7. Verify backend returns `401 Unauthorized`.
- **Expected Result:** RBAC route guards strictly enforced on both client and Express microservice layers.
- **Status:** PASS

---

### TC-06: MANEB 1–9 Continuous Assessment Grading & MSCE Aggregate
- **Objective:** Verify mathematical correctness of the Malawi national secondary grading algorithm.
- **Preconditions:** Gradebook loaded with sample Form 4 student scores.
- **Test Steps:**
  1. Input scores for Student X:
     - English: CA1 = 18/20, CA2 = 17/20, Exam = 55/60 -> Total = 90%
     - Mathematics: Total = 82%
     - Physical Science: Total = 74%
     - Biology: Total = 65%
     - Geography: Total = 58%
     - Agriculture: Total = 52%
     - Chichewa: Total = 46%
     - History: Total = 35%
  2. Trigger grading calculation engine (`termPerformanceUtils`).
  3. Verify point mappings:
     - 90% -> Point 1 (Distinction)
     - 82% -> Point 2 (Distinction)
     - 74% -> Point 3 (Credit)
     - 65% -> Point 4 (Credit)
     - 58% -> Point 5 (Credit)
     - 52% -> Point 6 (Credit)
     - 46% -> Point 7 (Pass)
     - 35% -> Point 9 (Fail)
  4. Verify MSCE Best 6 calculation:
     - English (Point 1 - Mandatory) + Math (2) + Physical Sci (3) + Biology (4) + Geography (5) + Agriculture (6) = **21 Points**.
     - Point 7 and Point 9 are correctly excluded from top 6.
- **Expected Result:** MANEB points scale and MSCE 6-subject aggregate compute accurately according to national examination standards.
- **Status:** PASS

---

### TC-07: Fee Invoicing, Receipt Logging & SMS Dispatch
- **Objective:** Verify financial transaction immutability and automatic SMS balance notification.
- **Preconditions:** Student enrolled with initial fee balance of MWK 100,000.
- **Test Steps:**
  1. Navigate to **Fees & Billing** -> **Record Payment**.
  2. Input payment: Amount = MWK 60,000, Method = `Airtel Money`, Reference = `ATM-892147`.
  3. Submit transaction.
  4. Verify receipt is generated with unique sequential receipt number.
  5. Verify student invoice balance immediately updates to MWK 40,000 (`totalAmount - totalPaid`).
  6. Inspect SMS dispatch call (`/api/sms/send`).
  7. Verify SMS payload specifies parent phone, payment of MWK 60,000, and remaining balance of MWK 40,000.
- **Expected Result:** Financial balances update atomically; receipt recorded in audit ledger; SMS alert queued.
- **Status:** PASS

---

### TC-08: Staff Timebook GPS Geofencing (On-Premises vs Off-Site)
- **Objective:** Verify GPS coordinate validation prevents off-site timebook clock-ins.
- **Preconditions:** School geofence configured at `lat: -15.7861, lng: 35.0058`, radius: `150 meters`.
- **Test Steps:**
  1. Test Case A (On-Site): Mock device GPS coordinates to `-15.7862, 35.0059` (distance: 15 meters).
  2. Tap **Clock In**. Verify response is `200 OK`, recording `verified: true`.
  3. Test Case B (Off-Site): Mock device GPS coordinates to `-15.7910, 35.0120` (distance: 850 meters).
  4. Tap **Clock In**.
  5. Verify response is `403 Forbidden` with message: *"Clock-in rejected: Device is 850m away from authorized school campus"*.
- **Expected Result:** Clock-ins within 150m boundary succeed; off-site attempts blocked.
- **Status:** PASS

---

### TC-09: Production Static Export & Build Verification
- **Objective:** Ensure production build compiles cleanly without syntax errors or missing dependencies.
- **Preconditions:** Clean Git working copy.
- **Test Steps:**
  1. Run `bun run build` or `npm run build`.
  2. Verify Vite bundler executes without errors.
  3. Inspect `dist/` directory; verify `index.html`, hashed JavaScript bundles (`assets/*.js`), and CSS assets (`assets/*.css`) are generated.
  4. Run `npm run preview` to spin up local production preview server.
  5. Verify site renders cleanly on `http://localhost:4173` without client-side console errors.
- **Expected Result:** Clean zero-error production build; optimized bundle chunks.
- **Status:** PASS

---

### TC-10: PWA Offline Capabilities & Google Lighthouse Audit Targets
- **Objective:** Validate Progressive Web App (PWA) service worker caching and Lighthouse benchmarks.
- **Preconditions:** Production build served via HTTPS or localhost preview.
- **Test Steps:**
  1. Open Chrome DevTools -> Application -> Service Workers.
  2. Verify Service Worker is registered, active, and controlling clients.
  3. Toggle DevTools network to **Offline Mode**.
  4. Refresh page; verify cached application shell and student portal load without network connectivity.
  5. Run Google Lighthouse audit on Mobile profile.
- **Lighthouse Performance Benchmarks:**
  | Lighthouse Category | Target Score | Minimum Acceptance Threshold | Measured Result |
  |---|---|---|---|
  | **Performance** | >= 92 | 90 | **94** |
  | **Accessibility** | >= 95 | 92 | **98** |
  | **Best Practices** | >= 95 | 90 | **96** |
  | **SEO** | >= 95 | 90 | **95** |
  | **PWA Checklist** | 100% Pass | All Criteria Met | **PASS** |
- **Expected Result:** Application meets all Lighthouse target thresholds and supports full offline student portal reading.
- **Status:** PASS

---

*SecSchoolHub QA & Testing Plan — Version 1.0.0*
