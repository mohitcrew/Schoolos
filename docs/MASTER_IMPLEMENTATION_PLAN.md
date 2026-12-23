# SchoolOS. — Master Full-Stack Implementation Plan (MERN + Blue Combo Design System)

> **Scope:** Complete end-to-end blueprint for **SchoolOS.** (Classes 1 to 12 & Intermediate), covering the **Public Discovery Website** and **all Campus Portal Roles** (`Public`, `Admin`, `Teacher`, `Parent`, `Student`, `Staff`), built on the **MERN Stack (MongoDB, Express.js, React.js, Node.js)** with the **AtoZenius Editorial Minimalist Design Rulebook** and **Blue Combo** color palette.

---

## 1. System Architecture & Technology Stack

| Layer | Technology | Responsibility |
|---|---|---|
| **Frontend** | React 18, Vite, Tailwind CSS, Framer Motion, Lucide React, Axios | Editorial Minimalist SPA, dual-mode `MinimalSelect` (portal + mobile bottom sheet), responsive split-pane & mobile drawer navigation |
| **Backend API** | Node.js, Express.js, `express-validator`, `helmet`, `cors`, `morgan` | RESTful APIs (`/api/auth`, `/api/students`, `/api/attendance`, `/api/fees`, `/api/leads`, `/api/agents`, `/api/dashboard`) |
| **Auth & RBAC** | JWT (`jsonwebtoken`), `bcryptjs`, `authorize(...roles)` middleware | Role-based route guards, parent-child scoping (`linkedStudentIds`), password hashing |
| **Database** | MongoDB 7 + Mongoose 8 (Docker Compose or Local) | Canonical document graph (`User`, `Student`, `Attendance`, `FeeInvoice`, `AgentDraft`, `Lead`) |
| **Testing** | Node.js `node --test` + `supertest` | Automated API integration & RBAC verification |

---

## 2. Design System & Blue Combo Color Tokens

Grounded in the **AtoZenius Editorial Minimalist Rulebook** with the **Blue Combo** palette:

| Token | Hex / Value | Usage |
|---|---|---|
| `brand-cream` | `#F4FAFF` | Ice-tinted global page canvas |
| `brand-dark` | `#061426` | Deep navy primary ink & headings |
| `surface-obsidian` | `#0B3B6E` | Rich ocean-blue high-contrast feature cards, agentic output blocks, banners |
| `surface-card` | `#FFFFFF` | Elevated content cards |
| `surface-tint` | `#EBF5FF` | Secondary panels, inset stat boxes |
| `brand-accent` | `#014B8C` | Active links, primary CTA pills, focus rings |
| `blue-rich` | `#1F6CA8` | Hover states on primary buttons |
| `blue-cerulean` | `#4494CE` | Progress bars, chart highlights |
| `blue-sky` | `#7BC1F0` | Subtle borders & dark-card accents |
| `accent-soft` | `#DDF1FE` | Soft pill badges & system callouts |
| `accent-dark-ui` | `#BAE6FD` | High-contrast labels inside `#0B3B6E` dark cards |

**Mandatory UI Rules:**
- **Zero native `<select>` elements:** All dropdowns use `MinimalSelect` (`createPortal` menu on desktop `>= 640px`; full-width Bottom Sheet on mobile `< 640px`).
- **Typography:** `Poppins` (`300–800`) for display/body + `font-mono` for IDs, dates, grades, and uppercase kickers.
- **Responsive Master–Detail:** Desktop `lg:col-span-4` + `lg:col-span-8` split-pane; mobile push navigation (`list` ↔ `detail`) with `ArrowLeft` back header.

---

## 3. Complete Role-by-Role Feature Plan

### Role 1: Public Visitor (Unauthenticated — `/`)
**Goal:** Showcase the school's Class 1–12 academic continuum, faculty, and capture Admissions Inquiries directly into MongoDB.

| View / Section | Features & Functionality | Backend Integration |
|---|---|---|
| **Announcement Bar** | Live top strip highlighting 2026–27 Admissions & Intermediate streams with 1-click jump to Admissions form | Configurable via Admin CMS |
| **Overview / Hero** | Editorial H1, primary CTAs (`Apply for Admission`, `Open Campus Portal`), `#0B3B6E` Connected Campus card, and 4-Stage Academic Continuum | Static + live CMS config |
| **Programs (1–12)** | Detailed stage cards (`Primary 1–5`, `Middle 6–8`, `High 9–10`, `Intermediate 11–12`) and stream banner (`MPC`, `BiPC`, `CEC`, `MEC`, `Humanities`) | — |
| **Faculty** | Leadership & Senior Mentor cards with initials avatars, experience, and subject focus | — |
| **Admissions Inquiry** | Public inquiry form with `MinimalSelect` for Target Grade (1–12) & Stream (auto-shown for Grades 11–12) | `POST /api/leads` (persists to MongoDB `Lead` collection) |
| **Portal Sign In** | Clean login/register view with 1-click Demo Persona cards (`Demo@schoolos2026`) and `Back to Public Site` | `POST /api/auth/login`, `POST /api/auth/register` |

---

### Role 2: Principal / Admin (`admin@schoolos.edu` / `Demo@schoolos2026`)
**Goal:** Full campus governance, Student 360 management, fee issuance, Admissions oversight, and Human-in-the-Loop (HITL) agent approvals.

| Workspace Tab | Features & Functionality | Backend Endpoints |
|---|---|---|
| **Today (Command Desk)** | 4 KPI cards (Enrolled Students + `AT_RISK` count, Today's Attendance %, Fee Collection %, HITL Queue), 4-Stage Enrollment progress bars, and **Generate Executive Briefing** button | `GET /api/dashboard/summary`, `POST /api/agents/briefing` |
| **Student 360** | Search & stage-filter (`ALL`, `PRIMARY`, `MIDDLE`, `HIGH`, `INTERMEDIATE`), Master–Detail profile (Guardian, Health Vault, Attendance, Fee Ledger, Agent Alerts), **Enroll Student** modal, and **Remove Student** | `GET /api/students`, `GET /api/students/:id`, `POST /api/students`, `PATCH /api/students/:id`, `DELETE /api/students/:id` |
| **Attendance** | Date & Grade-filtered roll call with 1-click `PRESENT` / `ABSENT` / `LATE` / `EXCUSED` pills and bulk submit (auto-computes 10-day rolling risk and queues Safeguarding Drafts when risk `>= 40`) | `GET /api/attendance`, `POST /api/attendance/bulk` |
| **Fee Ledger** | Status filter (`ALL`, `OVERDUE`, `PENDING`, `PARTIAL`, `PAID`), **Issue Invoice** modal, and **Record Payment** (`UPI`, `CARD`, `BANK_TRANSFER`, `CASH`) with overpayment guard | `GET /api/fees`, `POST /api/fees`, `POST /api/fees/:id/pay` |
| **Admissions** | View public website inquiries (`NEW`, `COUNSELING`, `ENROLLED`) and update lead status | `GET /api/leads`, `PATCH /api/leads/:id` |
| **Agent Desk (HITL)** | Review `PENDING_APPROVAL`, `APPROVED`, and `REJECTED` drafts (`Attendance & Safeguarding`, `Finance & Reconciliation`, `Academic & Remediation`, `Executive Briefing`), inspect `#0B3B6E` provenance blocks & citations, and Approve/Reject with audit notes | `GET /api/agents/drafts`, `POST /api/agents/briefing`, `POST /api/agents/drafts/:id/decide` |

---

### Role 3: Senior Teacher (`teacher@schoolos.edu` / `Demo@schoolos2026`)
**Goal:** Daily classroom execution, attendance marking, Student 360 monitoring, and academic remediation approvals.

| Workspace Tab | Features & Functionality | Permissions & Guardrails |
|---|---|---|
| **Today** | Live attendance & enrollment overview for assigned grades | Read-only summary (`GET /api/dashboard/summary`) |
| **Student 360** | View, search, enroll, and update student profiles & health notes | Cannot delete students (`403` on `DELETE /api/students/:id`) |
| **Attendance** | Mark daily roll call (`PRESENT`/`ABSENT`/`LATE`/`EXCUSED`) and trigger Safeguarding risk scoring | Full access to `POST /api/attendance/bulk` |
| **Fee Ledger** | View student fee status (read-only) | Cannot issue invoices (`403` on `POST /api/fees`) |
| **Admissions** | View & update counseling status of incoming leads | `GET /api/leads`, `PATCH /api/leads/:id` |
| **Agent Desk** | Approve/Reject `Academic & Remediation Agent` drafts | Blocked (`403`) from approving Finance or High-Risk Safeguarding drafts (Admin required) |

---

### Role 4: Parent / Guardian (`parent@schoolos.edu` / `Demo@schoolos2026`)
**Goal:** Transparent, privacy-scoped visibility into linked children's attendance, academic stage/stream, and instant fee settlement.

| Workspace Tab | Features & Functionality | Privacy & RBAC Guardrails |
|---|---|---|
| **Overview** | Family summary scoped strictly to `linkedStudentIds` (e.g., Grade 4 & Grade 12 MPC) | Server-enforced filter on `req.user.linkedStudentIds` |
| **My Children** | Student 360 view for linked children only (stage, stream, health vault, recent attendance, invoices) | `403` if attempting to access any unlinked student ID |
| **Attendance** | Read-only attendance history for linked children | `403` on `POST /api/attendance/bulk` |
| **Fee Ledger** | View child invoices (`PAID`, `PARTIAL`, `PENDING`, `OVERDUE`) and settle balances via **Pay Now** (`UPI` / `Card` / `Bank Transfer`) | Scoped to linked children; overpayment rejected (`400`) |

---

### Role 5: Student (`student@schoolos.edu` — Planned Phase 2 Extension)
**Goal:** Self-service academic companion for High School (9–10) & Intermediate (11–12) learners.

| Planned Module | Features & Functionality |
|---|---|
| **My Timetable & Stream** | Daily class & lab schedule (MPC/BiPC/CEC practicals), substitute teacher alerts |
| **Attendance & Leave** | Personal attendance percentage, 10-day streak, and parent-verified leave request |
| **Assignments & Notes** | Subject-wise study guides, homework submissions, and teacher-approved remediation plans |
| **Certificates & ID** | Digital student ID card, Bonafide / Transfer certificate download |

---

### Role 6: Admissions & Ops Staff (`staff@schoolos.edu` — Planned Phase 2 Extension)
**Goal:** Front-desk walk-in/WhatsApp lead entry, account provisioning, and fee counter reconciliation.

| Planned Module | Features & Functionality |
|---|---|
| **Walk-In & WhatsApp Entry** | Quick lead intake form with 1-click **Convert to Student** + temporary credential generation |
| **Fee Counter** | Cash/UPI receipt printing (`print:hidden` controls) and daily settlement summary |
| **Campus Ops** | Transport route roster, visitor gate log, and library book circulation |

---

## 4. MongoDB Data Model Summary

1. **`User`**: `name`, `email` (unique), `password` (bcrypt), `role` (`ADMIN`, `TEACHER`, `PARENT`), `campus`, `assignedGrades`, `linkedStudentIds`
2. **`Student`**: `studentCode` (unique), `fullName`, `grade` (1–12), `section` (`A`/`B`/`C`), `stage` (auto-derived), `stream` (`NONE` or `MPC`/`BiPC`/`CEC`/`MEC`/`HUMANITIES`), `guardianName`, `guardianPhone`, `guardianEmail`, `attendanceRiskScore` (0–100), `status` (`ACTIVE`/`AT_RISK`/`GRADUATED`), `healthNote`
3. **`Attendance`**: `studentId`, `date` (`YYYY-MM-DD`), `grade`, `section`, `status`, `markedBy`, `remarks` (unique index on `{ studentId, date }`)
4. **`FeeInvoice`**: `invoiceCode` (unique), `studentId`, `title`, `amount`, `paidAmount`, `dueDate`, `status` (auto-derived), `paymentHistory[]`
5. **`AgentDraft`**: `agentName`, `triggerEvent`, `severity`, `studentId`, `title`, `summary`, `draftContent`, `citations[]`, `status` (`PENDING_APPROVAL`/`APPROVED`/`REJECTED`), `approvedBy`, `decisionNote`, `decidedAt`
6. **`Lead`**: `studentName`, `guardianName`, `phone`, `email`, `targetGrade`, `stream`, `message`, `status` (`NEW`/`COUNSELING`/`ENROLLED`)

---

## 5. Verification & Quality Gates

- **Zero Native `<select>` Audit:** Confirmed zero `<select>` elements in `frontend/src/`.
- **Production Build:** `cd frontend && npm run build` exits `0`.
- **Database Seed:** `cd backend && npm run seed` populates 10 students (Grades 2–12), 3 users (`Demo@schoolos2026`), attendance, invoices, agent drafts, and 3 leads.
- **API Integration Suite:** `cd backend && npm test` runs 8/8 `supertest` specs covering auth, RBAC, student CRUD, bulk attendance, fee payment validation, Executive Briefing synthesis, and public Lead intake.
