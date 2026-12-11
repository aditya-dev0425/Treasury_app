# Treasury — Master Task List

> **Team Ownership**
> - **Aditya (Backend & Database):** owns `/server` | Branch: `aditya/<feature>` | AI: Gemini
> - **Dinesh (Frontend & UI):** owns `/client` | Branch: `dinesh/<feature>` | AI: ChatGPT

---

## Phase 0: Repository, Docs & Workflow Setup

### Aditya & Dinesh (Do Together)
- [x] Create shared GitHub repository (`Treasury_app`)
- [x] Add collaborator and accept invite
- [x] Clone repository locally on both laptops
- [x] Add `CONTEXT.md` (locked tech stack, schemas, API contract, theme, AI rules)
- [ ] Add root `.gitignore` (`node_modules/`, `.env`, `dist/`, `.DS_Store`)
- [ ] Add `TASKS.md` (this file) and `PROGRESS.md` (daily status log)
- [ ] Create `/client` and `/server` folders on `main` and push initial structure
- [ ] Both developers pull latest `main` before creating feature branches

---

## Phase 1: Project Foundation

### Dinesh — Frontend (`/client`)
- [ ] Initialize React + Vite (JavaScript) project inside `/client`
- [ ] Install and configure Tailwind CSS with custom Burnt Terracotta & Forest Sage palette (Light & Dark tokens)
- [ ] Install `react-router-dom` and `axios`
- [ ] Create `services/api.js` (Axios instance pointing to `VITE_API_URL` from `.env`)
- [ ] Build `ThemeContext.jsx` and `ThemeToggle` button (Light/Dark mode saved in `localStorage`)
- [ ] Set up page routes: `/`, `/login`, `/register`, `/post`, `/item/:id`, `/chat`, `/profile`
- [ ] Build shared layout components: responsive `Navbar` (with ThemeToggle) + `Footer`

### Aditya — Backend (`/server`)
- [ ] Initialize Node.js + Express project inside `/server`
- [ ] Install core dependencies (`express`, `mongoose`, `cors`, `dotenv`, `bcryptjs`, `jsonwebtoken`, `multer`, `cloudinary`)
- [ ] Create MongoDB Atlas cluster and connect via `config/db.js` using `MONGO_URI` in `.env`
- [ ] Configure `config/cloudinary.js` with Cloudinary credentials from `.env`
- [ ] Set up folder structure: `config/`, `models/`, `routes/`, `controllers/`, `middleware/`
- [ ] Configure CORS, JSON body parsing, and a `GET /api/health` test route in `server.js`

---

## Phase 2: Authentication & AKGEC Verification

### Dinesh — Frontend (`/client`)
- [ ] Build Register page (`/register`) with name, college email, and password
- [ ] Add frontend validation for AKGEC email format (`[name][student_number]@akgec.ac.in`)
- [ ] Build Login page (`/login`) with validation and clear error messages
- [ ] Create `AuthContext.jsx` to store JWT token, current user, and login/logout functions
- [ ] Build `ProtectedRoute` wrapper for `/post`, `/chat`, and `/profile`
- [ ] Update `Navbar` to dynamically toggle between Login/Register and Post/Chat/Profile/Logout

### Aditya — Backend (`/server`)
- [ ] Create `models/User.js` (`name`, `email`, `passwordHash`, `createdAt`)
- [ ] Build `POST /api/auth/register` (enforce `/^[a-zA-Z]+[0-9]+@akgec\.ac\.in$/i`, hash password with `bcryptjs`, return `{ token, user }`)
- [ ] Build `POST /api/auth/login` (verify credentials, return `{ token, user }`)
- [ ] Build `middleware/authMiddleware.js` to verify JWT from `Authorization` header
- [ ] Build `GET /api/auth/me` (protected route returning logged-in user info)

---

## Phase 3: Core Lost & Found Features

### Dinesh — Frontend (`/client`)
- [ ] Build reusable `ItemCard` component (photo, title, Lost/Found badge, category, location, date, Open/Returned badge)
- [ ] Build public Home Feed (`/`) with responsive card grid (accessible without login)
- [ ] Build Search bar + filters for **Category** (including `Others`), **Location**, **Lost/Found type**, and **Open/Returned status**
- [ ] Build Post Item page (`/post`) with Lost/Found toggle, category dropdown, location picker/input, description, date, and live image preview
- [ ] Build public Item Detail page (`/item/:id`) showing full photo, details, and uploader's name (no public phone/email)
- [ ] Add "Mark as Returned" and "Delete" buttons visible only to the item's owner

### Aditya — Backend (`/server`)
- [ ] Build `middleware/uploadMiddleware.js` using `multer` (restrict file size to 5MB and JPG/PNG/WebP only)
- [ ] Create `models/Item.js` (`title`, `description`, `type`, `category`, `location`, `date`, `imageUrl`, `status`, `postedBy`, `createdAt`)
- [ ] Build `POST /api/items` (protected: upload image to Cloudinary + save item to MongoDB)
- [ ] Build `GET /api/items` (public: support `?search=`, `?category=`, `?location=`, `?type=`, `?status=` filters)
- [ ] Build `GET /api/items/:id` (public: populate `postedBy.name` only — never expose email)
- [ ] Build `PATCH /api/items/:id/status` (protected, owner-only: mark item as `"returned"`)
- [ ] Build `DELETE /api/items/:id` (protected, owner-only: delete item from DB and Cloudinary)

---

## Phase 4: Privacy-First In-App Chat

### Dinesh — Frontend (`/client`)
- [ ] Wire "Message Finder / Owner" button on `/item/:id` (redirects to `/login` if not logged in, otherwise opens/starts chat)
- [ ] Build Chat Inbox & Conversation page (`/chat`) showing active conversations on the left and messages on the right
- [ ] Display the linked item's title/thumbnail at the top of each chat window
- [ ] Build message input bar to send messages and auto-scroll to latest message

### Aditya — Backend (`/server`)
- [ ] Create `models/Conversation.js` (`itemId`, `participants`, `updatedAt`)
- [ ] Create `models/Message.js` (`conversationId`, `senderId`, `text`, `createdAt`)
- [ ] Build `POST /api/chats` (protected: start or return existing conversation for `{ itemId }`)
- [ ] Build `GET /api/chats` (protected: list all conversations for the logged-in user)
- [ ] Build `GET /api/chats/:conversationId/messages` (protected, participant-only: fetch chat history)
- [ ] Build `POST /api/chats/:conversationId/messages` (protected, participant-only: save and return new message)

---

## Phase 5: User Dashboard, Polish & Hardening

### Dinesh — Frontend (`/client`)
- [ ] Build User Profile / Dashboard (`/profile`) listing the logged-in user's own Lost & Found posts
- [ ] Add loading skeletons/spinners, empty states, and toast notifications for actions/errors
- [ ] Add fallback placeholder image for broken or missing item photos
- [ ] Test and polish mobile responsiveness + Light/Dark mode contrast across all pages

### Aditya — Backend (`/server`)
- [ ] Build centralized `middleware/errorHandler.js` and add request input validation
- [ ] Audit all protected routes to verify owner-only (items) and participant-only (chats) permissions
- [ ] Create a seed script with sample AKGEC campus items for easy testing

---

## Phase 6: Integration, Testing & Deployment

### Aditya & Dinesh (Do Together)
- [ ] **Aditya:** Deploy `/server` to Render and configure production `.env` variables
- [ ] **Dinesh:** Deploy `/client` to Vercel and set `VITE_API_URL` to the live Render backend URL
- [ ] Verify CORS between live Vercel frontend and live Render backend
- [ ] Run full end-to-end test: Browse (logged out) -> Register (`@akgec.ac.in`) -> Login -> Post Item with Photo -> Filter by Location/Category -> Start Chat -> Mark Returned -> Delete
- [ ] Update `README.md` with project description, setup steps, live link, and screenshots

---

## Git Workflow Rules
1. Never push code directly to `main` (except initial docs setup).
2. Always pull latest `main` before starting a task: `git checkout main && git pull origin main`.
3. Create a branch using your prefix: `git checkout -b aditya/<task>` or `git checkout -b dinesh/<task>`.
4. Open a Pull Request on GitHub, merge into `main`, delete the branch, and update `TASKS.md` + `PROGRESS.md`.