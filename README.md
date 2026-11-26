# 🎟️ EventBook — Event & Ticket Booking Platform

A full-stack **MERN** college project: users browse and book event tickets,
organizers create and manage their events, and an admin approves events and
oversees the whole platform.

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React (Vite) + Tailwind CSS + React Router + Axios |
| Backend | Node.js + Express + Mongoose |
| Database | MongoDB (local or MongoDB Atlas) |
| Auth | JWT + bcryptjs, role-based access control (RBAC) |

## Architecture

```
event-ticket-booking/
├── server/                 # Express API (port 5000)
│   ├── server.js           # Entry point: connects DB, mounts routes
│   ├── config/db.js        # MongoDB connection (clear error if MONGO_URI is wrong)
│   ├── models/             # User, Event, Booking (Mongoose schemas)
│   ├── middleware/         # auth.js (JWT check), authorize.js (RBAC roles)
│   ├── controllers/        # Business logic: auth, events, bookings, admin
│   ├── routes/             # Thin route files: auth, events, bookings, admin
│   └── seed/seed.js        # Demo users + 6 sample events
└── client/                 # React app (Vite dev server, port 5173)
    └── src/
        ├── api/axios.js        # Axios instance + JWT interceptor
        ├── context/AuthContext.jsx  # Login state, token in localStorage
        ├── components/         # Navbar, EventCard, ProtectedRoute
        └── pages/              # Login, Register, Events, EventDetail,
                                # MyBookings, OrganizerDashboard, CreateEvent,
                                # AdminDashboard
```

**How it works (request flow):** React page → Axios (JWT attached automatically)
→ Express route → `protect` middleware (valid JWT?) → `authorize` middleware
(role allowed?) → controller → Mongoose model → MongoDB.

**Key design decisions (good viva points):**
- **No overbooking:** booking uses one atomic `findOneAndUpdate`
  (`availableSeats >= qty`, then `$inc: -qty`). Two users booking the last
  seats at the same time cannot both succeed.
- **Approval workflow:** organizer-created events start as `pending`; only
  `approved` events are listed to users; admin approves/rejects them.
- **Ownership:** an organizer can edit/delete only their own events
  (checked in the controller); an admin can edit/delete any.
- **Cancel restores seats:** cancelling a booking sets it to `cancelled`
  and increments `availableSeats` back.
- **Passwords** are hashed with bcrypt; the API never returns them.
- **Public signup can never create an admin** — only `user`/`organizer`.

## Run locally

**Prerequisites:** Node.js 18+, npm, and MongoDB — either local MongoDB
(`mongod` running) or a free MongoDB Atlas cluster.

### 1. Backend (Terminal 1)

```bash
cd server
npm install
cp .env.example .env        # then set MONGO_URI and JWT_SECRET inside
npm run seed                # demo users + 6 sample events (needs MongoDB up)
npm run dev                 # http://localhost:5000  (or: npm start)
```

### 2. Frontend (Terminal 2)

```bash
cd client
npm install
cp .env.example .env        # VITE_API_URL=http://localhost:5000/api
npm run dev                 # http://localhost:5173
```

Open http://localhost:5173 and log in with a demo account below.

> If MongoDB is not running, the server stops immediately with a clear
> message: `Could not start server: MongoDB connection failed... set MONGO_URI
> in server/.env`. Start MongoDB (or use Atlas) and run it again.

## Demo logins (all use password `123456`)

| Email | Role | Lands on |
| --- | --- | --- |
| `admin@eventbook.in` | Admin | Admin dashboard |
| `organizer@eventbook.in` | Organizer | Organizer dashboard |
| `user@eventbook.in` | User | Events list |

Seeded events (Lucknow): Lucknow Music Night (Concert), TechFest 2026
(Tech Fest), Lucknow Super Giants T20 match (Sports), Hasya Kavi Sammelan
(Comedy), Data Science Workshop, Awadhi Food Fest (Food Fest — starts
**pending**, so the admin has one to approve in the demo).

## API endpoints

Base URL: `http://localhost:5000/api` — `🔒` = needs JWT, roles in brackets.

| Method | Endpoint | Auth | What it does |
| --- | --- | --- | --- |
| GET | `/health` | — | Server health check |
| POST | `/auth/register` | — | Register (role: user/organizer only) |
| POST | `/auth/login` | — | Login, returns JWT + user |
| GET | `/auth/me` | 🔒 | Who is logged in |
| GET | `/events?search=&category=&date=` | — | List **approved** events, with filters |
| GET | `/events/:id` | — | One event |
| POST | `/events` | 🔒 organizer/admin | Create event (starts `pending`) |
| GET | `/events/organizer/my-events` | 🔒 organizer/admin | My events, any status |
| PUT | `/events/:id` | 🔒 owner/admin | Edit event |
| DELETE | `/events/:id` | 🔒 owner/admin | Delete event |
| POST | `/bookings` | 🔒 | Book tickets (atomic seat check) |
| GET | `/bookings/my-bookings` | 🔒 | My bookings + ticket codes |
| GET | `/bookings/organizer` | 🔒 organizer/admin | Bookings on my events |
| DELETE | `/bookings/:id` | 🔒 owner/admin | Cancel booking, seats restored |
| GET | `/admin/stats` | 🔒 admin | Users/events/bookings/revenue/pending |
| GET | `/admin/users` | 🔒 admin | All users |
| DELETE | `/admin/users/:id` | 🔒 admin | Delete a user (not self/admins) |
| GET | `/admin/events` | 🔒 admin | All events, any status |
| PUT | `/admin/events/:id/approve` | 🔒 admin | Approve an event |
| PUT | `/admin/events/:id/reject` | 🔒 admin | Reject an event |
| GET | `/admin/bookings` | 🔒 admin | All bookings |

## GitHub

```bash
cd event-ticket-booking
git init
git add .
git commit -m "Event & Ticket Booking Platform (MERN)"
git branch -M main
git remote add origin https://github.com/<your-username>/event-ticket-booking.git
git push -u origin main
```

> `.env` files are gitignored — never commit `MONGO_URI` or `JWT_SECRET`.
> Only `.env.example` is committed.

## Deployment

**Full step-by-step guide: [`DEPLOY.md`](DEPLOY.md)** — Atlas → GitHub → Render
(backend, via `render.yaml`) → Vercel (frontend, via `client/vercel.json`) →
seed demo data. About 15 minutes, all free, no card.

Quick summary:

| Part | Service | Config in repo |
| --- | --- | --- |
| Database | MongoDB Atlas (free M0) | `MONGO_URI` in Render |
| Backend | Render (free) | `render.yaml` — Root `server`, `npm install` / `npm start`, health `/api/health` |
| Frontend | Vercel (free) | `client/vercel.json` — Vite build, `dist`, SPA rewrite |
| Local Docker | `docker compose up --build` | `docker-compose.yml` (MongoDB included) |

Env vars on Render: `MONGO_URI` (Atlas string), `JWT_SECRET` (auto-generated),
`CLIENT_URL` (your Vercel URL). On Vercel: `VITE_API_URL` =
`https://<your-render-service>.onrender.com/api`.

Verified 26 Nov 2026: production build passes, API health/login/booking
tested end-to-end against a live MongoDB (seed: 6 events, 3 users; booking
2 tickets = ₹1,998 with ticket code).

## Viva tips

- Explain the flow: Register → JWT in localStorage → Axios interceptor →
  `protect` → `authorize('organizer')` → controller → MongoDB.
- Explain the atomic booking update and why a plain read-then-write would
  allow overbooking.
- Explain the three roles and where each is enforced (frontend
  `ProtectedRoute` for UX, backend `authorize` for real security).
