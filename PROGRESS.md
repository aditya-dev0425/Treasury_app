# Treasury — Progress Tracker

**Current Phase:** Phase 2 — Auth & AKGEC Verification (In Progress)  
**Last Updated:** 2026-12-16  

---

## Phase Overview
| Phase | Status | Owner(s) | Notes |
| :--- | :--- | :--- | :--- |
| Phase 0: Repo, Docs & Workflow | Completed | Aditya & Dinesh | Repo, `.gitignore`, `CONTEXT.md`, `TASKS.md`, `PROGRESS.md` live on `main` |
| Phase 1: Project Foundation | Completed (`/server`) | Aditya (`/server`), Dinesh (`/client`) | Express server, MongoDB Atlas, `/api/health`, and Cloudinary config done on `/server` |
| Phase 2: Auth & AKGEC Verification | In Progress | Aditya & Dinesh | `aditya/auth` branch active: `bcryptjs`, `jsonwebtoken`, `JWT_SECRET`, and `User.js` (with OTP fields) done; Brevo email helper + auth controllers/routes next |
| Phase 3: Core Lost & Found | Not Started | Aditya & Dinesh | — |
| Phase 4: In-App Chat | Not Started | Aditya & Dinesh | — |
| Phase 5: Dashboard & Polish | Not Started | Aditya & Dinesh | — |
| Phase 6: Integration & Deployment | Not Started | Aditya & Dinesh | — |

---

## Currently Working On
- **Aditya (Backend — `/server`):** Finishing Phase 2 on `aditya/auth` — Brevo OTP email helper (`utils/sendEmail.js`), `controllers/authController.js`, `middleware/authMiddleware.js`, and `routes/authRoutes.js`.
- **Dinesh (Frontend — `/client`):** Phase 1/2 frontend setup, routing, and Auth pages.

---

## Blockers & Open Decisions
- **Auth Flow Update (Heads-up for Dinesh):** Added **6-digit Email OTP verification** to registration so students must verify ownership of their `@akgec.ac.in` inbox before receiving a JWT. This adds `POST /api/auth/verify-otp` and `POST /api/auth/resend-otp` — `CONTEXT.md` will be updated once Phase 2 is ready to merge so `/client` can include an OTP verification step after Register.

---

## Completed Log (Newest First)

### 2026-12-16
- **Aditya:** Started Phase 2 on branch `aditya/auth` — installed `bcryptjs` and `jsonwebtoken`, configured `JWT_SECRET` in `.env`/`.env.example`, created `server/models/User.js` with AKGEC email regex validation and OTP verification fields (`isVerified`, `otpHash`, `otpExpiresAt`), and finalized Brevo HTTPS API for OTP email delivery.

### 2026-12-13
- **Aditya:** Built and merged `aditya/server-setup` into `main` — initialized `/server` (Node + Express with ES modules), created folder structure (`config/`, `controllers/`, `middleware/`, `models/`, `routes/`), connected MongoDB Atlas via `config/db.js`, added `.env.example`, and verified `GET /api/health` on `http://localhost:5000`.
- **Aditya:** Configured Cloudinary (`server/config/cloudinary.js`).

### 2026-12-11
- **Aditya:** Created `CONTEXT.md`, `TASKS.md`, and `PROGRESS.md`.
- **Aditya & Dinesh:** Created shared GitHub repository (`Treasury_app`), added collaborator, and cloned locally on both laptops.

---

## How to Update This File
At the end of every coding session (before pushing your PR), ask your AI (Gemini or ChatGPT) for an **end-of-day `PROGRESS.md` update**:
1. Add completed items under **Completed Log** with the date and your name.
2. Update **Currently Working On** and the **Phase Overview** table.
3. Note any bugs, API changes, or questions under **Blockers & Open Decisions** so your partner sees them immediately after pulling `main`.