# AtomQuest Hackathon Portal

Small, practical goal-setting and tracking portal built for the AtomQuest Hackathon. It covers the employee -> manager -> admin flow with real backend validation, seeded demo users, audit logs, reports, and a clickable React UI.

## Live Demo

Frontend:
https://atomquest-portal-frontend.vercel.app/employee

Backend health check:
https://atomquest-portal-g9rz.onrender.com/health

Backend API base:
https://atomquest-portal-g9rz.onrender.com/api

Demo credentials:

```text
Employee: employee@atomquest.local / Password123!
Manager:  manager@atomquest.local / Password123!
Admin:    admin@atomquest.local / Password123!
```
The app is deployed with a split setup:
Frontend on Vercel,
Backend on Render,
PostgreSQL database on Render.

## What This Does

- Employees can create goal sheets, assign thrust areas, UoM, targets, and weightage.
- Goal validation is enforced on both frontend and backend.
- Managers can review submitted goals, edit target/weightage during review, approve, or reject for rework.
- Approved goals get locked, so employees cannot quietly edit them later.
- Employees can submit quarterly check-ins with actual achievement, progress status, and comments.
- Managers/Admin can view team progress and reports.
- Admin can manage users, see cycles, and inspect audit logs.
- Reports include planned vs actual achievement and CSV export.
- Shared departmental KPIs are supported at the API level.
- Escalation, email, and Teams notification plumbing exists for reminders/escalations.

## Edge Cases I Took Care Of

- Total goal weightage must be exactly `100%`.
- Each goal must have at least `10%` weightage.
- Max `8` goals per employee.
- Negative actuals/targets are rejected.
- Check-ins are blocked outside the configured check-in window.
- Goal creation is blocked outside the goal submission window.
- Locked goals cannot be edited by employees/managers.
- Managers can only approve/edit their own direct reports.
- Employees cannot access admin APIs.
- Shared goal title/target are protected from recipient edits.
- Primary owner check-in syncs achievement across linked shared goals.
- Audit logs capture important actions like submit, approve, reject, update, check-in, escalation.
- Auth uses JWT in an `httpOnly` cookie.

## Tech Stack

- Frontend: React + Vite + TypeScript + Tailwind
- Backend: Node.js + Express + TypeScript
- Database: PostgreSQL
- ORM: Prisma
- Auth: JWT + role-based access
- Reports: Recharts + CSV export
- Jobs/Notifications: node-cron, Nodemailer, Teams webhook plumbing

## Demo Logins

All demo users use this password:

```text
Password123!
```

```text
Employee: employee@atomquest.local
Manager:  manager@atomquest.local
Admin:    admin@atomquest.local
```

## Screenshots

![Login screen](docs/screenshots/login.png)
![Employee goals](docs/screenshots/employee-goals.png)
![Manager approval queue](docs/screenshots/manager-queue.png)
![Admin console](docs/screenshots/admin-console.png)
![Reports dashboard](docs/screenshots/reports.png)

## How To Run Locally

Okay so first install:

- Node.js
- Docker Desktop
- Git, if you are cloning from GitHub

Then open Docker Desktop and wait until it says Docker is running.

From the project root:

```powershell
cd "atomquest portal"
```

Install dependencies:

```powershell
npm install
```

Start Postgres:

```powershell
docker compose up -d postgres
```

Generate Prisma client:

```powershell
npm run prisma:generate
```

Apply database migrations:

```powershell
cd apps/backend
npx prisma migrate dev
cd ../..
```

Seed demo data:

```powershell
npm run seed
```

## Start The App

Use two terminals.

Terminal 1, backend:

```powershell
cd "atomquest portal"
npm run dev:backend
```

Terminal 2, frontend:

```powershell
cd "atomquest portal"
npm run dev:frontend
```

Open the frontend URL Vite prints. Usually:

```text
http://localhost:5173
```

If that port is busy, Vite may use:

```text
http://localhost:5174
```

Backend health check:

```text
http://localhost:4000/health
```

You should see:

```json
{"ok":true}
```

## Useful Commands

Build backend:

```powershell
npm run build:backend
```

Build frontend:

```powershell
npm run build:frontend
```

Check DB migration status:

```powershell
cd apps/backend
npx prisma migrate status
cd ../..
```

Stop Postgres:

```powershell
docker compose down
```

## Notes

Azure AD SSO is not fully wired yet. Email and Teams are implemented as backend plumbing, but need real SMTP/webhook values in `.env` to send real notifications. The main hackathon demo flow works locally with seeded users.

