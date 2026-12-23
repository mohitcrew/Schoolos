# SchoolOS. — Agentic School Operating System (MERN Stack)

A full-stack **MERN (MongoDB, Express.js, React.js, Node.js)** application designed for **Classes 1 through 12 (Primary, Middle, High School & Intermediate/Senior Secondary)**. It unifies Student 360 records, daily attendance safeguarding, fee ledger reconciliation, and policy-gated Human-in-the-Loop (HITL) agentic workflows into a single responsive interface built with the **AtoZenius Editorial Minimalist Design System** and the **Blue Combo** color palette.

---

## Problem Statement

Schools managing Classes 1–12 often rely on disconnected spreadsheets and legacy tools for admissions, daily roll calls, fee tracking, and parent communication. Critical attendance risks go unnoticed until end-of-term, fee follow-ups are manual, and parents lack a transparent view of their children's records. **SchoolOS** solves this with a canonical student graph, automated attendance risk scoring, and policy-gated AI drafts that always require human approval before outreach.

---

## Features & Functionality

- **Public Discovery Website (`PublicSite.jsx`):**
  - AtoZenius-inspired editorial landing page with announcement strip, 4-stage academic continuum (Primary 1–5, Middle 6–8, High 9–10, Intermediate 11–12), Faculty showcase, and a live Admissions Inquiry form (`POST /api/leads`) persisted to MongoDB.
- **Role-Based Authentication (JWT + RBAC):**
  - `ADMIN` (Principal): Full campus command desk, student enrollment/removal, fee invoice creation, Executive Briefing synthesis, and HITL draft approvals.
  - `TEACHER`: Student 360 directory, bulk daily attendance roll call, and Academic & Remediation draft approvals.
  - `PARENT`: Scoped automatically to linked children only (`linkedStudentIds`), with attendance visibility and online fee payment.
- **Student 360 Directory (Classes 1–12):**
  - Automatic academic stage derivation (`PRIMARY` 1–5, `MIDDLE` 6–8, `HIGH` 9–10, `INTERMEDIATE` 11–12).
  - Senior Secondary stream support (`MPC`, `BiPC`, `CEC`, `MEC`, `HUMANITIES`).
  - Master–detail split-pane on desktop and push navigation on mobile.
- **Daily Attendance & Safeguarding Engine:**
  - Bulk roll-call submission (`POST /api/attendance/bulk`) with 10-day rolling risk calculation.
  - Automatically queues an `Attendance & Safeguarding Agent` draft (`PENDING_APPROVAL`) whenever a student's risk score crosses `>= 40`.
- **Fee Ledger & Payment Reconciliation:**
  - Invoice issuance (`PAID`, `PARTIAL`, `PENDING`, `OVERDUE`) and validated payment recording (`UPI`, `CARD`, `BANK_TRANSFER`, `CASH`) with overpayment prevention.
- **Policy-Gated Agentic Desk (HITL):**
  - Drafts include source citations and an audit trail (`approvedBy`, `decisionNote`, `decidedAt`).
  - Live `Executive Briefing Agent` (`POST /api/agents/briefing`) computes a Composite Health Score from live MongoDB metrics.
- **UI/UX Design System (AtoZenius + Blue Combo):**
  - Ice-tinted canvas (`#F4FAFF`), deep navy ink (`#061426`), deep navy-obsidian cards (`#041E3A`), and Blue Combo accents (`#014B8C`, `#1F6CA8`, `#4494CE`, `#7BC1F0`, `#DDF1FE`).
  - Zero native `<select>` elements: uses a custom dual-mode `MinimalSelect` (portal dropdown on desktop, bottom sheet on mobile).

---

## Technologies Used

- **Frontend:** React 18, Vite, Tailwind CSS, Framer Motion, Lucide React, Axios
- **Backend:** Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`, `helmet`, `cors`, `morgan`
- **Database:** MongoDB 7 (local or Docker Compose)
- **Testing:** Node.js built-in test runner (`node --test`) + `supertest`

---

## Application Architecture

```text
school-os-copy/
├── backend/
│   ├── src/
│   │   ├── config/db.js          # Mongoose connection helper
│   │   ├── middleware/           # JWT auth, role guard, validation, error handler
│   │   ├── models/               # User, Student, Attendance, FeeInvoice, AgentDraft
│   │   ├── routes/               # auth, students, attendance, fees, agents, dashboard
│   │   ├── seed/seedData.js      # Seeds 10 students (Gr 2-12), 3 users, fees, drafts
│   │   ├── app.js                # Express app configuration
│   │   └── server.js             # Entry point
│   └── tests/api.test.js         # Supertest API integration suite
├── frontend/
│   ├── src/
│   │   ├── components/           # Navbar (desktop + mobile drawer), MinimalSelect
│   │   ├── context/              # AuthContext (JWT session & user hydration)
│   │   ├── lib/api.js            # Axios instance with Bearer token interceptor
│   │   ├── pages/                # Login, Dashboard, Students, Attendance, Fees, Agents
│   │   └── App.jsx               # Role-aware workspace shell
│   └── tailwind.config.js        # Blue Combo + AtoZenius design tokens
└── docker-compose.yml            # MongoDB 7 container
```

---

## Setup & Installation Instructions

### Prerequisites
- Node.js `v20+` (tested on `v24.14.1`)
- MongoDB `7+` running locally on `27017` (or Docker Desktop)

### 1. Start MongoDB (if not already running locally)
```bash
docker compose up -d
```

### 2. Configure & Seed Backend
```bash
cd backend
cp .env.example .env
npm install
npm run seed
```

### 3. Install Frontend Dependencies
```bash
cd ../frontend
npm install
```

---

## Instructions to Run the Application

1. **Start the Express API** (in `backend/`):
   ```bash
   npm run dev
   ```
   API runs at `http://localhost:5000` (health check: `GET /api/health`).

2. **Start the React Vite Frontend** (in `frontend/`):
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

3. **Run Backend Integration Tests** (in `backend/`):
   ```bash
   npm test
   ```

4. **Demo Accounts (1-Click Login on `/login`):**
   | Role | Email | Password | Portal Route |
   |---|---|---|---|
   | **Principal / Admin** | `admin@schoolos.edu` | `Demo@schoolos2026` | `/portal/admin` |
   | **Senior Teacher** | `teacher@schoolos.edu` | `Demo@schoolos2026` | `/portal/teacher` |
   | **Parent Portal** | `parent@schoolos.edu` | `Demo@schoolos2026` | `/portal/parent` |
   | **Student Portal** | `student@schoolos.edu` | `Demo@schoolos2026` | `/portal/student` |
   | **Ops Staff** | `staff@schoolos.edu` | `Demo@schoolos2026` | `/portal/staff` |

---

## Demonstration & Screenshots

- **Login & 1-Click Demo Personas:** `http://localhost:5173` — Switch between Admin, Teacher, and Parent views immediately.
- **Campus Command Desk:** Live KPIs, Stage Distribution (Primary to Intermediate), and 1-click Executive Briefing synthesis.
- **Student 360 & Attendance Safeguarding:** Mark a student `ABSENT` in Attendance Desk to observe the rolling risk score update and automatic creation of a `PENDING_APPROVAL` Safeguarding Draft in Agent Desk.

---

## AI Development Experience (Code0 VS Code Extension)

During development, the **Code0 VS Code Extension** (`frigga.code0`) was used as an AI pair-programming assistant across the MERN stack:

1. **Mongoose Schema & Stage/Stream Modeling (`Student.js`, `FeeInvoice.js`)**
   - *How Code0 helped:* Generated initial Mongoose schema structures and pre-save hooks for deriving academic stages (`PRIMARY`–`INTERMEDIATE`) from grades `1–12` and auto-updating invoice statuses (`PAID`, `PARTIAL`).
   - *Independently verified:* Tested edge cases where Grades `< 11` had a non-empty stream and confirmed the pre-save hook resets `stream` to `'NONE'`, plus verified overpayment rejection in `feeRoutes.js`.
   - *Outcome:* Clean, self-validating MongoDB models with zero inconsistent state.

2. **Role-Scoped Express APIs & Error Handling (`studentRoutes.js`, `errorHandler.js`)**
   - *How Code0 helped:* Assisted in scaffolding `express-validator` chains and mapping Mongoose `11000` duplicate-key and `ValidationError` exceptions into uniform JSON responses.
   - *Independently verified:* Wrote and ran `backend/tests/api.test.js` with `supertest` to confirm `PARENT` users receive `403` on `POST /api/students` and only see linked children on `GET /api/students`.
   - *Outcome:* 7/7 integration tests passing with strict RBAC enforcement.

3. **Dual-Mode `MinimalSelect` Component (`frontend/src/components/MinimalSelect.jsx`)**
   - *How Code0 helped:* Helped structure the `createPortal` viewport-clamping math for desktop dropdowns and the Framer Motion bottom-sheet drawer for mobile viewports (`< 640px`).
   - *Independently verified:* Audited the entire `frontend/src` tree to confirm zero native `<select>` tags exist and tested `vite build` for bundle cleanliness.
   - *Outcome:* Accessible, responsive selector matching the AtoZenius Design Rulebook.

4. **Attendance Risk Trigger & HITL Agent Queue (`attendanceRoutes.js`, `AgentsPage.jsx`)**
   - *How Code0 helped:* Drafted the 10-day rolling absence/late risk formula and the `AgentDraft` deduplication query so duplicate pending alerts are not spammed.
   - *Independently verified:* Executed bulk roll-call requests against local MongoDB and verified that `TEACHER` accounts cannot approve Finance/Safeguarding drafts (`403`), enforcing Admin HITL governance.
   - *Outcome:* End-to-end event-to-draft safeguarding workflow.

---

## Known Limitations

- **Simulated Agentic Drafts:** Agent drafts and Executive Briefings are deterministically synthesized from live MongoDB telemetry rather than calling an external LLM API, ensuring zero API key friction during evaluation.
- **Payment Gateway:** Fee payments record local transaction references (`UPI`, `CARD`, `BANK_TRANSFER`, `CASH`) in MongoDB without connecting to a live Razorpay/Stripe sandbox.
- **Single-Campus Seed:** The seed script populates one campus (`Main Campus`); multi-campus tenant isolation is scoped at the user/role level for this assignment.
