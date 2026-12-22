# School Operating System (SOS)

Event-driven, multi-tenant K-12 School Operating System built from the Master PRD v3.0.

## Architecture
- **Backend (`backend/`)**: Java Spring Boot 3.4 + Spring Security (JWT + 11 canonical `RoleCode`s) + Flyway (`V1`–`V5`: 107 SQL tables) + PostgreSQL Row-Level Security (`V100` + `V101` closing the `V2–V5` RLS gap) + `WorkflowOrchestrator` (Transactional Outbox + 60s SLA sweeper).
- **Frontend (`frontend/`)**: Next.js 15 App Router + TypeScript + Tailwind CSS (Pine `#1B4332` & Warm Canvas `#FAF9F5` tokens, `Lexend`, `Source Sans 3`, `JetBrains Mono`, `Ctrl+K` / `Cmd+K` jump, offline attendance queue `sos_offline_attendance_queue`).
- **Database (`docker-compose.yml`)**: PostgreSQL 16 + Redis 7 for `prod` profile, with H2 PostgreSQL-mode fallback for zero-dependency local dev & testing.

## Quick Start (Local Dev)
1. **Backend**:
   ```powershell
   $jdk = (Get-ChildItem "C:\Program Files\Java\jdk*" | Select-Object -First 1).FullName
   $env:JAVA_HOME = $jdk
   cd backend
   .\mvnw.cmd spring-boot:run
   ```
2. **Frontend**:
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
3. Open `http://localhost:3000` and click **1-Click Demo Bootstrap** (or **Launch Demo School**) to provision an isolated demo tenant and sign in as Principal.

## Running with Docker PostgreSQL 16 + RLS (`prod` profile)
```powershell
docker compose up -d
cd backend
.\mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=prod
```

## Verification
- Backend E2E Test Suite (`SchoolOsE2eTests`): `.\mvnw.cmd test`
- Frontend Production Build: `npm run build`
