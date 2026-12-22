# Full-Product Implementation Plan — Agentic School Operating System (Class 1 to Intermediate / Grade 12)

> **Target**: Production-grade, multi-campus **Agentic School Operating System** serving **Classes 1 through 12 (Primary, Middle, High School & Intermediate/Senior Secondary)** — designed for an advanced startup engineering team (not an MVP).  
> **Reference Codebase**: [`mohitcrew/school-os`](https://github.com/mohitcrew/school-os.git) (Spring Boot 3.4 · Next.js 15 · Flyway `V1–V5` + PostgreSQL RLS `V100–V101`).

---

## 1. Strategic Architecture: From Event-Driven ERP to Multi-Agent School OS

### 1.1 Core Design Principle
1. **Canonical Graph**: One `Student`, `Guardian`, `StaffMember`, `Enrollment`, and `LedgerEntry` graph across Classes 1–12.
2. **Transactional Outbox (`outbox_events`)**: Every operational mutation commits atomically with an outbox event.
3. **Policy-Gated Agentic Layer**: Domain agents sit *above* deterministic workflows—never bypassing RBAC, PostgreSQL `FORCE ROW LEVEL SECURITY`, Maker-Checker financial controls, or human-in-the-loop (HITL) safeguarding gates.

### 1.2 Production Cloud Topology (`ap-south-1` AWS Mumbai)
- **API Tier**: Spring Boot 3.4 (Java 21/25, Virtual Threads enabled) on ECS Fargate / EKS with Horizontal Pod Autoscaling.
- **Web Tier**: Next.js 15 App Router (SSR + Edge Middleware) on Vercel / CloudFront + ECS.
- **Mobile Tier**: React Native / Flutter apps for **Teacher**, **Parent**, **Student**, and **Bus Attendant** with encrypted SQLite offline queue (`sos_offline_attendance_queue`).
- **Data Tier**: PostgreSQL 16 Multi-AZ (with `V100` + `V101` `FORCE ROW LEVEL SECURITY` on all 107+ tables), Redis 7 Cluster (OTP rate limits, session cache, distributed locks), Amazon SQS/Kafka (async outbox relay & webhook retries), Private S3 with KMS (documents, report cards, incident evidence via short-lived pre-signed URLs).

---

## 2. Multi-Agent OS Architecture (Class 1–12)

| Agent | Triggering Events / Schedule | Authorized Tools (Scoped by `TenantContext`) | Mandatory Human-in-the-Loop (HITL) Gate |
|---|---|---|---|
| **Admissions Counselor Agent** | `lead.created`, 48h SLA breach, incomplete application | Deduplicate phone+grade, score lead, draft WhatsApp follow-up, suggest interview slots | Counselor approves outreach; Principal approves scholarship/fee waiver; 1-click convert requires verified docs |
| **Attendance & Safeguarding Agent** | `attendance.marked`, `incident.reported` | Recompute 10-day rolling risk, detect sibling/bus patterns, draft intervention plan | **Zero unapproved parent notices** on `HIGH`/`CRITICAL` incidents (`approve-parent-notice` required) |
| **Academic & Remediation Agent** | `assignment.submitted`, `assessment.marks_entered` | Cluster learning gaps, suggest remedial groups, draft lesson plans & report-card narratives | Teacher edits & approves narrative; **Principal/Owner must publish** report cards |
| **Timetable & Substitution Agent** | `staff.leave.approved`, room clash | Rank available teachers by subject/load, prepare handover packet, notify substitute | Substitute explicitly accepts (`POST /substitutes/{id}/accept`); Coordinator approves overrides |
| **Finance & Reconciliation Agent** | `invoice.overdue`, gateway settlement CSV | Classify aging risk, draft calm non-shaming reminders, flag settlement mismatches | **Strict Maker-Checker**: Agent/Accountant cannot self-approve refunds, discounts, or expenses |
| **Transport & Campus Ops Agent** | `transport.delayed`, low inventory, maintenance due | Notify *only* affected route guardians, open vendor work orders, track hostel occupancy | Operations Lead signs off vendor payouts & emergency broadcasts |
| **Executive Briefing Agent** | Daily 07:30 IST & Multi-Campus Review | Synthesize Composite Health Score (`0–100`), anomaly feed, and campus benchmarking deck | Read-only synthesis with clickable source citations (`AuditLog`, `Student360`, `Ledger`) |

### Agent Safety & Governance Controls
- **Per-School AI Kill-Switch** (`schools.ai_enabled`): Returns `403 AI_DISABLED_FOR_SCHOOL` immediately when disabled.
- **Prompt & Output Provenance (`ai_jobs`)**: Every draft stores `input_summary`, `output_draft`, `citations_json`, `requested_by_user_id`, and `approved_by_user_id` in `audit_logs`.
- **Observability**: Track token cost per tenant, tool-call latency, approval vs. rejection rate (drift signal), and fallback rate.

---

## 3. Full Class 1 to Intermediate (Grade 12) Domain Scope

### 3.1 Stage-Specific Academic & Operational Capabilities
- **Primary (Classes 1–5)**: Competency/activity rubrics, parent pick-up authorization & gate QR/OTP, allergy & medical vault (`health_notes_restricted`), phonics/reading remediation groups.
- **Middle & High School (Classes 6–10)**: CBSE/ICSE/State exam blueprints, continuous & periodic assessments, lab & library circulation (`library_items`), house/club tracking, counselor case management (`counselor_cases`).
- **Intermediate / Senior Secondary (Classes 11–12)**:
  - Stream & elective management (MPC, BiPC, CEC, MEC, Humanities) via `academic_configs`.
  - Practical/lab batch scheduling, internal/board mark moderation, Transfer/Bonafide/Migration certificate generation.
  - College/career counseling cases, competitive-exam attendance exemptions, and automated graduation into `alumni_records`.

### 3.2 Complete Enterprise ERP Modules (Phase 2 Extensions Already Modeled in `V2–V5`)
- **Finance Pro**: Double-entry export (Tally/Zoho/QuickBooks), maker-checker `expense_records`, `procurement_requests`, `vendor_payments`, and monthly `payroll_records` (PF/ESI/TDS-ready).
- **Campus Ops Pro**: `hostel_rooms` & `hostel_logs`, `inventory_items` (auto-reorder alerts), `asset_items` (preventive maintenance), `vendors_directory` & `vendor_work_orders`, `campus_visitors`, `hardware_devices` (RFID/Biometric).
- **HR & Recruitment**: `job_openings`, `job_candidates` pipeline, `staff_appraisals` (1–5 rating + goals), document expiry alerts.
- **Platform Builders & DPDP**: `automation_rules`, signed HMAC `webhooks`, `custom_saved_items` (report/dashboard builders), `data_retention_policies`, `data_subject_requests`, `backup_snapshots`.

---

## 4. 16-Week Parallel Startup Execution Roadmap (4 Squads)

| Phase | Weeks | Squad A (Platform, Auth, Mobile) | Squad B (Agents, Admissions, Academics) | Squad C (Finance, Payroll, Integrations) | Squad D (Ops, Transport, QA, Security) |
|---|---|---|---|---|---|
| **Track 1: Production Core** | W1–W4 | Deploy `prod` Postgres + `V100`/`V101` RLS, Redis sessions, S3 KMS pre-signed URLs | Outbox relay on SQS, Lead 48h SLA agent, Homework/Marks keyboard grid | Razorpay/Cashfree UPI adapter + HMAC webhook, Tally CSV export | Biometric/RFID webhook ingestion, Offline attendance conflict UI |
| **Track 2: Class 1–12 Depth** | W5–W8 | React Native Teacher & Parent PWAs/apps with encrypted offline queue | Streams/Electives (11–12), Question Bank, Online Quizzes, AI Narrative Drafts | Maker-Checker Discounts & Expenses, 3-stage WhatsApp BSP reminders | Live Bus GPS adapter, Hostel & Library circulation, Visitor Gate tablet mode |
| **Track 3: Enterprise ERP** | W9–W12 | Multi-campus role/campus switcher, Temporary Delegations, DPDP DSAR portal | Multi-campus Review Workspace, Executive Briefing Agent, Alumni campaigns | Staff Payroll & Statutory exports, Procurement & Vendor payouts | Inventory, Asset Maintenance, Work Orders, Operational Anomaly Feed |
| **Track 4: Hardening & Scale** | W13–W16 | Chaos & offline-sync stress tests, 10k concurrent user load test | AI red-team & prompt-injection suite, citation accuracy audit | Financial ledger reconciliation invariant tests (`SUM(debits) - SUM(credits)`) | OWASP/RLS penetration test, 10-day school onboarding automation |

---

## 5. Non-Negotiable Production Exit Gates
1. **Zero Cross-Tenant Leaks**: Automated RLS integration tests running against real PostgreSQL 16 verifying `V100` + `V101` across all 107 tables.
2. **Financial Invariants**: Idempotent payment keys, append-only `ledger_entries`, and server-enforced Maker-Checker (`403` on self-approval).
3. **Offline Sync Integrity**: Deterministic LWW conflict resolution (`clientUpdatedAt`) with full `attendance_sync_conflicts` audit trail.
4. **Performance SLAs**: `< 60s` teacher roll call, `< 30s` Leadership `Today` load (`p95 < 300ms`), `< 10` working days school onboarding.
