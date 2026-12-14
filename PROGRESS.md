# Treasury — Progress Tracker

**Current Phase:** Phase 2 — Authentication & AKGEC Verification  
**Last Updated:** 2026-12-14  

---

## Phase Overview
| Phase | Status | Owner(s) | Notes |
| :--- | :--- | :--- | :--- |
| Phase 0: Repo, Docs & Workflow | Completed | Aditya & Dinesh | Repo, `.gitignore`, `CONTEXT.md`, `TASKS.md`, `PROGRESS.md` live on `main` |
| Phase 1: Project Foundation | In Progress | Aditya (`/server` ✅), Dinesh (`/client`) | Aditya's backend foundation is 100% complete and merged |
| Phase 2: Auth & AKGEC Verification | In Progress | Aditya (`/server`), Dinesh (`/client`) | Next up: `User` model, `@akgec.ac.in` validation, JWT auth |
| Phase 3: Core Lost & Found | Not Started | Aditya & Dinesh | — |
| Phase 4: In-App Chat | Not Started | Aditya & Dinesh | — |
| Phase 5: Dashboard & Polish | Not Started | Aditya & Dinesh | — |
| Phase 6: Integration & Deployment | Not Started | Aditya & Dinesh | — |

---

## Currently Working On
- **Aditya (Backend — `/server`):** Starting Phase 2 (`models/User.js`, `/api/auth/register`, `/api/auth/login`, `authMiddleware.js`, `/api/auth/me`) on `aditya/auth`.
- **Dinesh (Frontend — `/client`):** Phase 1 React + Vite + Tailwind setup, theme toggle, and routing.

---

## Blockers & Open Decisions
- None right now.

---

## Completed Log (Newest First)

### 2026-12-14
- **Aditya:** Installed `cloudinary`, added `CLOUDINARY_*` keys to `.env` and `.env.example`, configured `server/config/cloudinary.js`, and merged `aditya/cloudinary-setup` into `main` (completing all Phase 1 backend tasks).

### 2026-12-13
- **Aditya:** Built and merged `aditya/server-setup` into `main` — initialized `/server` (Node + Express with ES modules), created folder structure (`config/`, `controllers/`, `middleware/`, `models/`, `routes/`), connected MongoDB Atlas via `config/db.js`, added `.env.example`, and verified `GET /api/health` on `http://localhost:5000`.

### 2026-12-11
- **Aditya:** Created `CONTEXT.md`, `TASKS.md`, and `PROGRESS.md`.
- **Aditya & Dinesh:** Created shared GitHub repository (`Treasury_app`), added collaborator, and cloned locally on both laptops.

---

## How to Update This File
At the end of every coding session (before pushing your PR), ask your AI (Gemini or ChatGPT) for an **end-of-day `PROGRESS.md` update**:
1. Add completed items under **Completed Log** with the date and your name.
2. Update **Currently Working On** and the **Phase Overview** table.
3. Note any bugs, API changes, or questions under **Blockers & Open Decisions** so your partner sees them immediately after pulling `main`.