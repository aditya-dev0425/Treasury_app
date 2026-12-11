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
- **Authentication:** JWT (`jsonwebtoken`) + `bcryptjs`.
- **Image Uploads:** `multer` + Cloudinary.
- **In-App Chat:** REST API endpoints for conversations/messages (with optional `socket.io` upgrade for real-time later).
- **Hosting:** Vercel (`/client`) + Render (`/server`).

---

## 4. Core Business Rules
1. **AKGEC-Only Signup:** Registration is strictly limited to college emails matching `[name][student_number]@akgec.ac.in`.
   - Regex pattern: `/^[a-zA-Z]+[0-9]+@akgec\.ac\.in$/i`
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
│       ├── pages/          # Home, Login, Register, PostItem, ItemDetail, Chat, Profile
│       ├── services/       # api.js (Axios instance)
│       └── App.jsx
└── server/                 # Owned by Aditya (Node + Express + MongoDB)
    ├── .env                # PORT, MONGO_URI, JWT_SECRET, CLOUDINARY_*
    ├── config/             # db.js, cloudinary.js
    ├── controllers/        # authController.js, itemController.js, chatController.js
    ├── middleware/         # authMiddleware.js, uploadMiddleware.js, errorHandler.js
    ├── models/             # User.js, Item.js, Conversation.js, Message.js
    ├── routes/             # authRoutes.js, itemRoutes.js, chatRoutes.js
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
  "createdAt": "ISO Date"
}
```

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
- `POST /api/auth/register` — Validate `@akgec.ac.in` format, hash password, return `{ token, user }`.
- `POST /api/auth/login` — Verify credentials, return `{ token, user }`.
- `GET /api/auth/me` *(Protected)* — Return logged-in user info.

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