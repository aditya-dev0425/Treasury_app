# Treasury — Project Context, Specs & AI Rules

> **IMPORTANT FOR AI ASSISTANTS (Gemini & ChatGPT):**
> Read this entire file before writing or modifying any code. Follow the exact folder ownership, API contract, schemas, and coding rules below so Aditya's backend and Dinesh's frontend connect cleanly without merge conflicts.

---

## 1. Project Overview
**Treasury** is a campus lost-and-found web app for **AKGEC** students.
- Anyone can **browse, search, and filter** both **Lost** and **Found** items without logging in.
- Students **must log in** to upload an item or start an **in-app chat** about an item.
- **Privacy-First Contact:** Personal phone numbers and emails are never shown publicly. Students talk via in-app chat and can voluntarily share contact info there if both agree.

---

## 2. Team Ownership & AI Tools (Do Not Cross-Edit)
| Developer | Role | Owned Folder | Branch Naming | AI Tool |
| :--- | :--- | :--- | :--- | :--- |
| **Aditya** | Backend & Database | `/server` | `aditya/<feature>` | Gemini |
| **Dinesh** | Frontend & UI | `/client` | `dinesh/<feature>` | ChatGPT |

---

## 3. Tech Stack (Locked)
- **Language:** JavaScript (ES6+) across both frontend and backend (no TypeScript).
- **Frontend (`/client`):** React + Vite + Tailwind CSS, `react-router-dom`, `axios`.
- **Backend (`/server`):** Node.js + Express.js.
- **Database:** MongoDB Atlas with Mongoose.
- **Authentication:** JWT (`jsonwebtoken`) + `bcryptjs` + 6-digit Email OTP verification via Brevo HTTPS API.
- **Image Uploads:** `multer` + Cloudinary.
- **In-App Chat:** REST API endpoints for conversations/messages (with optional `socket.io` upgrade for real-time later).
- **Hosting:** Vercel (`/client`) + Render (`/server`).

---

## 4. Core Business Rules
1. **AKGEC-Only Signup + Email OTP Verification:** Registration is strictly limited to college emails matching `[name][student_number]@akgec.ac.in`.
   - Regex pattern: `/^[a-zA-Z]+[0-9]+@akgec\.ac\.in$/i`
   - **Mandatory OTP Step:** Signing up generates and emails a 6-digit OTP (valid for 10 minutes) to the student's `@akgec.ac.in` inbox via Brevo's HTTPS API. Students **do not** receive a JWT until they verify their OTP, and unverified accounts cannot log in.
2. **Public vs. Protected Actions:**
   - **Public (No Login):** View feed, search, filter by category/location/type/status, view item details.
   - **Protected (Login Required):** Post a Lost/Found item, start/reply in a chat, mark own item as Returned, delete own item.
3. **Item Categories:**
   `ID Card`, `Electronics`, `Keys`, `Water Bottle`, `Bag & Wallet`, `Books & Notes`, `Accessories`, `Clothing`, `Others`
4. **Locations:**
   Users enter or pick a campus location when posting (e.g., `Central Library`, `Canteen`, `CS/IT Block`, `Mechanical Block`, `Hostel`, `Auditorium`, `Main Ground`, or custom text). The feed must include a **Location filter** so students can narrow down items by place.

---

## 5. Folder Structure
```text
Treasury_app/
├── .gitignore
├── CONTEXT.md              # Master spec & AI rules (this file)
├── TASKS.md                # Shared task checklist
├── PROGRESS.md             # Daily progress log
├── client/                 # Owned by Dinesh (React + Vite + Tailwind)
│   ├── .env                # VITE_API_URL=http://localhost:5000/api
│   └── src/
│       ├── components/     # Navbar, Footer, ItemCard, ThemeToggle, ProtectedRoute
│       ├── context/        # AuthContext.jsx, ThemeContext.jsx
│       ├── pages/          # Home, Login, Register (with OTP step), PostItem, ItemDetail, Chat, Profile
│       ├── services/       # api.js (Axios instance)
│       └── App.jsx
└── server/                 # Owned by Aditya (Node + Express + MongoDB)
    ├── .env                # PORT, MONGO_URI, JWT_SECRET, CLOUDINARY_*, BREVO_API_KEY, BREVO_SENDER_EMAIL
    ├── config/             # db.js, cloudinary.js
    ├── controllers/        # authController.js, itemController.js, chatController.js
    ├── middleware/         # authMiddleware.js, uploadMiddleware.js, errorHandler.js
    ├── models/             # User.js, Item.js, Conversation.js, Message.js
    ├── routes/             # authRoutes.js, itemRoutes.js, chatRoutes.js
    ├── utils/              # sendEmail.js (Brevo OTP helper)
    └── server.js
```

---

## 6. Database Schemas (Shared Data Contract)
*Do not rename these fields without updating this file and notifying both developers.*

### User
```json
{
  "_id": "ObjectId",
  "name": "Aditya Sharma",
  "email": "aditya2310045@akgec.ac.in",
  "passwordHash": "hashed_string",
  "isVerified": true,
  "otpHash": "hashed_6_digit_otp_or_null",
  "otpExpiresAt": "ISO Date or null",
  "createdAt": "ISO Date"
}
```
*(Backend never sends `passwordHash`, `otpHash`, or `otpExpiresAt` to `/client`.)*

### Item
```json
{
  "_id": "ObjectId",
  "title": "Blue Milton Water Bottle",
  "description": "Found on the second floor near room 204.",
  "type": "found",
  "category": "Water Bottle",
  "location": "CS/IT Block",
  "date": "2026-12-11",
  "imageUrl": "[https://res.cloudinary.com/](https://res.cloudinary.com/)...",
  "status": "open",
  "postedBy": "ObjectId (ref: User)",
  "createdAt": "ISO Date"
}
```
*(Allowed `type`: `"lost"` | `"found"`. Allowed `status`: `"open"` | `"returned"`.)*

### Conversation & Message (In-App Chat)
```json
// Conversation
{
  "_id": "ObjectId",
  "itemId": "ObjectId (ref: Item)",
  "participants": ["ObjectId (ref: User)", "ObjectId (ref: User)"],
  "updatedAt": "ISO Date"
}

// Message
{
  "_id": "ObjectId",
  "conversationId": "ObjectId (ref: Conversation)",
  "senderId": "ObjectId (ref: User)",
  "text": "Hey, I think that's my bottle! It has a small dent on the cap.",
  "createdAt": "ISO Date"
}
```

---

## 7. REST API Contract
Base URL: `/api`

### Auth (`/api/auth`)
- `POST /api/auth/register` — Body: `{ name, email, password }`. Validates `@akgec.ac.in` format, hashes password, saves user with `isVerified: false`, emails a 6-digit OTP (10-min expiry). Returns `201 { message, email }` (**no JWT yet**).
- `POST /api/auth/verify-otp` — Body: `{ email, otp }`. Verifies the 6-digit OTP and expiry, sets `isVerified: true`, clears OTP fields, and returns `200 { token, user }`.
- `POST /api/auth/resend-otp` — Body: `{ email }`. Generates and emails a fresh 6-digit OTP for an unverified account. Returns `200 { message }`.
- `POST /api/auth/login` — Body: `{ email, password }`. Verifies credentials and `isVerified === true`. Returns `200 { token, user }`. If credentials are valid but `isVerified` is `false`, returns `403 { message, requiresVerification: true, email }` so `/client` can redirect the student to the OTP verification step.
- `GET /api/auth/me` *(Protected)* — Returns logged-in user info `{ user }`.

> **Frontend Auth Flow (`/client`):** Register form → on `201`, show 6-digit OTP verification step/page (with a "Resend OTP" button) → on `verify-otp` success, save JWT in `AuthContext` and log the user in. On Login, if the API returns `403` with `requiresVerification: true`, redirect to the OTP verification step and allow resending the code.

### Items (`/api/items`)
- `GET /api/items` — Public feed. Supports query params: `?search=`, `?category=`, `?location=`, `?type=`, `?status=`.
- `GET /api/items/:id` — Public single item details (populates `postedBy.name` only — **never expose email**).
- `POST /api/items` *(Protected)* — Multipart form-data (`image` file + item fields). Uploads to Cloudinary, saves to DB.
- `PATCH /api/items/:id/status` *(Protected, Owner Only)* — Toggle/mark status as `"returned"`.
- `DELETE /api/items/:id` *(Protected, Owner Only)* — Delete item post.

### Chat (`/api/chats`)
- `POST /api/chats` *(Protected)* — Start or fetch an existing conversation for `{ itemId }` between logged-in user and item's `postedBy`.
- `GET /api/chats` *(Protected)* — List all conversations for the logged-in user.
- `GET /api/chats/:conversationId/messages` *(Protected, Participant Only)* — Fetch all messages in a conversation.
- `POST /api/chats/:conversationId/messages` *(Protected, Participant Only)* — Send a new message `{ text }`.

---

## 8. Design & UI System
- **Vibe:** Clean, minimal, crisp utility (no clutter, no generic AI purple/blue gradients).
- **Theme:** Toggleable **Light Mode** and **Dark Mode** (saved in `localStorage`).
- **Color Palette:**
  - **Primary Accent:** Burnt Terracotta `#C2410C` (hover `#9A3412` in light / `#EA580C` in dark)
  - **Secondary / Success (Found & Returned):** Forest Sage `#2F6F4E`
  - **Lost Badge:** Muted Crimson `#B91C1C`
  - **Light Mode:** Background `#FAF8F5`, Surface/Cards `#FFFFFF`, Border `#E7E2DA`, Text `#1C1917`
  - **Dark Mode:** Background `#141312`, Surface/Cards `#1E1C1A`, Border `#2E2B28`, Text `#F5F2EB`
- **Typography:** Clean geometric sans-serif (`Plus Jakarta Sans` or `Inter`).

---

## 9. Strict Rules for AI Assistants (Gemini & ChatGPT)
1. **Explain & Comment Code:** Always add clear, concise comments explaining *why* key blocks work so Aditya and Dinesh can learn while building.
2. **Ask Before Installing Packages:** Never silently add or assume new `npm` packages. Always ask the developer for approval before suggesting `npm install <package>`.
3. **Respect Ownership:** Only write/edit files in `/server` when helping Aditya, and only in `/client` when helping Dinesh.
4. **End-of-Day `PROGRESS.md` Update:** Whenever the developer asks for an end-of-day wrap-up, generate a ready-to-paste update block for `PROGRESS.md` summarizing completed tasks, current status, and any blockers.