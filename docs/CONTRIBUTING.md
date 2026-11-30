# Contributing Guide & Developer Standards
## SecSchoolHub — Development Guidelines, Git Flow & Review Standards

**Document Version:** 1.0.0  
**Date:** 2026-11-30  
**Standard:** Conventional Commits 1.0.0 & Git Feature Branch Workflow  

---

## 1. Code of Conduct & Contribution Philosophy

We welcome contributions to **SecSchoolHub**! To ensure high quality, data security, and mathematical precision for schools relying on this platform, all contributors are expected to adhere to the guidelines set out in this document.

---

## 2. Git Branching Strategy

SecSchoolHub follows a structured Git Feature Branching model:

```mermaid
gitGraph
    commit id: "v1.0.0"
    branch feature/grading-curve
    checkout feature/grading-curve
    commit id: "feat: add score distribution curve"
    commit id: "test: add distribution tests"
    checkout main
    merge feature/grading-curve id: "merge PR #12"
    branch bugfix/sms-timeout
    checkout bugfix/sms-timeout
    commit id: "fix: add 5s timeout to Africa's Talking API"
    checkout main
    merge bugfix/sms-timeout id: "merge PR #13"
```

### Branch Naming Conventions
- **`main`**: Production-ready branch. Deploys automatically to Firebase Hosting via CI/CD. Never commit directly to `main`.
- **`feature/<short-description>`**: New features, modules, or UI components (e.g. `feature/portal-announcements`, `feature/bo-pdf-export`).
- **`bugfix/<issue-description>`**: Non-critical bug fixes (e.g. `bugfix/photo-aspect-ratio`, `bugfix/csv-bom-encoding`).
- **`hotfix/<critical-incident>`**: Urgent P1 production patches branched directly from `main`.
- **`docs/<topic>`**: Documentation updates or user manual additions.

---

## 3. Commit Message Conventions (Conventional Commits)

All commit messages must adhere to the [Conventional Commits](https://www.conventionalcommits.org/) specification:

```text
<type>(<optional scope>): <subject in imperative mood>

[optional body explaining WHY the change was made]

[optional footer(s) referencing issue numbers]
```

### Allowed Types
- **`feat`**: A new feature for the user or system (e.g. `feat(gradebook): calculate MSCE best 6 aggregate`).
- **`fix`**: A bug fix (e.g. `fix(timebook): resolve geodesic distance calculation floating point error`).
- **`docs`**: Documentation only changes (e.g. `docs(api): document timebook challenge endpoint`).
- **`style`**: Changes that do not affect code logic (formatting, missing semicolons).
- **`refactor`**: Code restructuring without adding features or fixing bugs.
- **`perf`**: Performance improvement (e.g. `perf(students): memoize virtualized nominal roll`).
- **`test`**: Adding missing tests or correcting existing tests.
- **`chore`**: Build process or tooling changes (e.g. updating dependencies).

### Example Commits
```text
feat(fees): add Airtel Money and TNM Mpamba transaction references
fix(library): sanitize ISBN barcode scan string before catalog lookup
test(ranking): verify tie-breaker logic for duplicate student marks
docs: update disaster recovery runbook with one-click Firebase rollback
```

---

## 4. Local Development Environment Setup

### 4.1 Prerequisites
- **Node.js 20+** or **Bun 1.1+**
- Git 2.40+
- Modern browser with Camera and Geolocation support (Chrome, Firefox, Safari)

### 4.2 Step-by-Step Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/your-org/secschoolhub.git
   cd secschoolhub/SecSchoolHub
   ```
2. Install dependencies:
   ```bash
   npm install
   # or with bun
   bun install
   ```
3. Copy environment configuration:
   ```bash
   cp .env.example .env
   ```
4. Start the companion server and Vite development environment:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` (or the port indicated in terminal).

---

## 5. Coding Standards & TypeScript Guidelines

### 5.1 Strict Typing
- Never use `any`. Always declare explicit TypeScript interfaces or union types (`Student`, `GradeRecord`, etc.).
- Ensure `tsc --noEmit` runs with zero warnings or errors.

### 5.2 React 19 & Styling Rules
- Use modern functional components with React Hooks.
- Avoid bulky external UI component libraries; utilize **Tailwind CSS v4** utility classes with standard CSS variables.
- Maintain responsive design supporting mobile screens down to 360px viewport width.
- Ensure all interactive elements include accessible `aria-label` tags and keyboard navigation support.

### 5.3 Mathematical & Financial Invariants
- Continuous Assessment components must strictly conform to: `CA1 <= 20`, `CA2 <= 20`, `Exam <= 60`, summing to `100`.
- All monetary amounts (MWK) must use standard decimal rounding to prevent floating-point discrepancies.

---

## 6. Testing Requirements

Before opening a Pull Request, you must verify that all automated test suites pass cleanly:

```bash
# Run the test runner
npm test

# Typecheck TypeScript files
npm run lint

# Verify production compilation
npm run build
```

If introducing a new calculation, grading rule, or utility function, you **MUST** include corresponding unit tests under [`tests/`](../tests/).

---

## 7. Pull Request (PR) Review Workflow

1. Push your feature branch to your fork or remote repository.
2. Open a Pull Request targeting the `main` branch.
3. Complete the PR template checklist:
   - [ ] Branch is rebased against latest `main`.
   - [ ] `npm test` passes with zero failures.
   - [ ] `npm run build` succeeds cleanly.
   - [ ] Code follows Conventional Commits.
   - [ ] No hardcoded API keys, passwords, or secrets committed.
4. Request review from at least one core maintainer.
5. Once approved and CI checks pass, the PR is squash-merged into `main`.

---

*SecSchoolHub Contributing Guide — Version 1.0.0*
