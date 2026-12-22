# Code0 VS Code Extension — Testing & Interview Evaluation Kit

> **Target Product Under Test**: [Code0 VS Code Extension (`frigga.code0`)](https://marketplace.visualstudio.com/items?itemName=frigga.code0)  
> **Test Environment Repository**: [`https://github.com/mohitcrew/school-os.git`](https://github.com/mohitcrew/school-os.git)  
> **Important Rule**: You are evaluating **Code0's** functionality, accuracy, reliability, and usability—*not* performing a separate QA audit of `school-os`. Always verify Code0's claims against the actual source files.

---

## 1. Environment & Setup Guide (Step-by-Step)

### 1.1 Install & Authenticate Code0
1. Open **Visual Studio Code** (or install from `https://code.visualstudio.com/`).
2. Install Code0 from the Marketplace URL or via terminal:
   ```powershell
   code --install-extension frigga.code0
   ```
3. Open the `school-os` repository in VS Code:
   ```powershell
   code "C:\Users\mohit\Desktop\BackUP\Internship-Assignment\school-os"
   ```
4. Complete Code0's onboarding and authentication flow in the VS Code sidebar.

### 1.2 Capture Exact Environment Details (For Submission Report)
Run this in PowerShell and paste the exact output into your **Environment & Setup Report**:
```powershell
systeminfo | Select-String "OS Name","OS Version"
code --version
code --list-extensions --show-versions | Select-String "frigga.code0"
git -C "C:\Users\mohit\Desktop\BackUP\Internship-Assignment\school-os" rev-parse --short HEAD
```

---

## 2. Scenario Coverage Matrix (8 Required Functional Areas)

| # | Required Scenario | Test Case IDs | Concrete Prompt to Test in Code0 on `school-os` | Ground-Truth Verification File(s) |
|---|---|---|---|---|
| 1 | **Installation & Onboarding** | `TC-001` to `TC-004` | Install, authenticate, open workspace, check initial indexing status | VS Code Extensions panel & Code0 sidebar |
| 2 | **Repository Understanding** | `TC-005` to `TC-007` | *"Summarize the architecture of this repository, including backend modules, database migrations, and frontend workspaces."* | `README.md`, `backend/pom.xml`, `frontend/package.json` |
| 3 | **File & Function Investigation** | `TC-008` to `TC-011` | *"Explain how `LeadershipController.todayCommandCenter` calculates `healthScore` and what fields it returns."* | `backend/src/main/java/com/sos/leadership/LeadershipController.java` |
| 4 | **Cross-File & Module Investigation** | `TC-012` to `TC-015` | *"Trace what happens end-to-end when `AttendanceController.syncBatch` marks a student `ABSENT` for the 3rd time in 10 days."* | `AttendanceController.java` -> `OutboxPublisher.java` -> `WorkflowOrchestrator.java` -> `NotificationEntity` |
| 5 | **Dependency & Relationship Investigation** | `TC-016` to `TC-018` | *"How does `TenantRlsAspect` interact with `TenantContext` and Flyway `V100` / `V101` PostgreSQL RLS policies?"* | `TenantContext.java`, `TenantRlsAspect.java`, `V100__row_level_security.sql`, `V101__rls_v2_to_v5.sql` |
| 6 | **Repeated & Follow-Up Questions** | `TC-019` to `TC-021` | Ask about `FinanceController.decideRefund`, then follow up: *"What HTTP status and error code are returned if the same user tries to approve their own refund?"* | `FinanceController.java` (`403 FORBIDDEN`, `MAKER_CHECKER_VIOLATION`) |
| 7 | **Response Consistency & Accuracy** | `TC-022` to `TC-024` | Ask twice in fresh chats: *"Which roles can view `healthNotesRestricted` in `StudentController`?"* Compare both answers to `HEALTH_PRIVILEGED_ROLES`. | `StudentController.java` (`OWNER`, `PRINCIPAL`, `ACADEMIC_COORDINATOR`, `IT_ADMIN`, + linked `PARENT`) |
| 8 | **Error Handling & Recovery** | `TC-025` to `TC-028` | Ask about a non-existent class (`NonExistentService.java`), disconnect network mid-query, send empty/ambiguous prompt, and test retry recovery. | Observe graceful error message vs. crash/hang/hallucination |

---

## 3. 3–5 Worked Code0 AI Exploration Examples (Ready to Execute & Verify)

> Run each prompt in Code0, record **Actual Output**, compare against **Independent Verification**, and capture a screenshot!

### Example 1: Cross-File Event Orchestration (`Attendance` -> `Outbox` -> `Risk` -> `Parent Alert`)
- **Prompt to Code0**: *"Trace the exact code path when a teacher calls `POST /api/v1/attendance/sync-batch` with an `ABSENT` status. Which database tables are updated and what tasks/notifications are created?"*
- **Expected Result**: Code0 should cite `AttendanceController.upsertAttendance`, deduplication via `clientEventId`, LWW conflict check via `clientUpdatedAt` (`AttendanceSyncConflictEntity`), publishing `attendance.marked` via `OutboxPublisher`, and `WorkflowOrchestrator.onAttendanceMarked` notifying guardians (`ACTION_REQUIRED`) and updating `StudentRiskScoreEntity` (`HIGH` + 24h `ACADEMIC_COORDINATOR` task at `>= 3` absences in 10 days).
- **Independent Verification**: Inspect `AttendanceController.java` and `WorkflowOrchestrator.java` (`onAttendanceMarked`).
- **Actual Code0 Result**: `[Fill after running in VS Code]`

### Example 2: Security & Maker-Checker Enforcement (`FinanceController`)
- **Prompt to Code0**: *"How does `FinanceController` prevent an accountant or principal from approving their own refund request? Cite the exact method, condition, and error response."*
- **Expected Result**: Code0 should cite `FinanceController.decideRefund` checking `r.getRequestedByUserId().equals(deciderId)` and throwing `SosException(HttpStatus.FORBIDDEN, "MAKER_CHECKER_VIOLATION", ...)`, and note that `APPROVED` refunds append a `REFUND_DEBIT` entry to `ledger_entries`.
- **Independent Verification**: Inspect `FinanceController.java` (`decideRefund`).
- **Actual Code0 Result**: `[Fill after running in VS Code]`

### Example 3: Multi-Tenant Row-Level Security (`V100` + `V101` + `TenantRlsAspect`)
- **Prompt to Code0**: *"How is multi-tenant isolation enforced in PostgreSQL in this repo, and why are there both `V100__row_level_security.sql` and `V101__rls_v2_to_v5.sql`?"*
- **Expected Result**: Code0 should explain `TenantContext` + `JwtAuthFilter`, `TenantRlsAspect` setting `app.current_tenant_id` / `app.rls_bypass` on `@Transactional` calls when `sos.rls.enabled=true`, and that `V100` enables `FORCE ROW LEVEL SECURITY` on `V1` tables while `V101` extends it to all `V2–V5` tenant tables.
- **Independent Verification**: Inspect `TenantRlsAspect.java`, `V100__row_level_security.sql`, and `V101__rls_v2_to_v5.sql`.
- **Actual Code0 Result**: `[Fill after running in VS Code]`

### Example 4: Frontend Offline Queue & Sync Flow (`Next.js`)
- **Prompt to Code0**: *"How does the teacher attendance page in the Next.js frontend store marks offline and sync them to the backend?"*
- **Expected Result**: Code0 should cite `frontend/src/lib/api.ts` (`sos_offline_attendance_queue`, `enqueueOfflineAttendance`, `clearOfflineQueue`) and `frontend/src/app/teacher/attendance/page.tsx` (`markStatus`, `syncBatch` calling `POST /attendance/sync-batch`).
- **Independent Verification**: Inspect `frontend/src/lib/api.ts` and `frontend/src/app/teacher/attendance/page.tsx`.
- **Actual Code0 Result**: `[Fill after running in VS Code]`

---

## 4. Defect Classification Rubric (For Section 4 of Your Report)
- **Actual Defect (Bug)**: Code0 crashes, freezes, fails to authenticate, hallucinates non-existent files/symbols when explicitly asked about repo code, gives contradictory answers to identical deterministic questions, or fails to recover from network/input errors.
- **Usability Improvement**: Works as designed, but UI/UX is confusing (e.g., unclear loading state, missing copy button, truncated code block, awkward panel layout).
- **Feature Request**: Capability not currently supported by Code0 (e.g., exporting chat as Markdown, visual call-graph diagram).
