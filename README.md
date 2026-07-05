# Totally Kids Preparatory School

A complete, production-ready **Single Page Application** and lightweight **school management portal** for **Totally Kids Preparatory School** — a premium early-childhood education centre in **Ibex Hill, Lusaka, Zambia** (ages 1–5).

The application serves three audiences — **parents & guardians**, **prospective parents**, and **school administration** — combining the school's public marketing website with a secure admin dashboard, backed by a relational **PostgreSQL** database.

---

## ✨ Features

### Public website
- **Warm hero** with Enroll, Download Fee Structure and Book Tour calls-to-action.
- **About Us** — philosophy, mission, vision, safety standards, teacher qualifications and classroom environment.
- **Curriculum** — school hours (07:30–12:30), age groups (1–5) and eight learning areas.
- **Announcements & Parent Notice Board** — filterable notices with category, priority, dates and a “New” badge, visible without logging in.
- **Upcoming Events** — interactive month calendar with clickable event details.
- **Parent Reviews** — average rating, total reviews, featured testimonials and a submission form (with optional photo). Reviews require admin approval.
- **Gallery** — category-filtered masonry gallery with a lightbox.
- **Virtual School Tour** — photo slideshow, promotional video and an in-person tour CTA.
- **Admissions** — full application form that stores data in PostgreSQL and returns an auto-generated application number.
- **Book a School Visit** — appointment booking with live slot availability and double-booking prevention.
- **Contact** — address, phone, email, an embedded map and a contact/enquiry form.

### Admin dashboard (`/admin`)
- Secure JWT authentication.
- Dashboard analytics (applications, bookings, reviews, enquiries, parents, events).
- Manage **Applications** (approve / reject / waitlist, notes, CSV export).
- Create, schedule, publish and archive **Announcements**.
- Manage **Events**, upload **Gallery** images, moderate & feature **Reviews**.
- **Parents** directory, **Bookings** management, and reply to **Enquiries**.
- Export reports to CSV.

### Design
- Soft blue (`#4A90E2`), pastel yellow and white palette, rounded cards, friendly emoji illustrations.
- Subtle Framer Motion animations (respecting `prefers-reduced-motion`).
- Accessible (skip links, focus styles, ARIA, semantic markup) and mobile-first.

---

## 🧱 Tech stack

| Layer     | Technology |
|-----------|------------|
| Frontend  | React 18, TypeScript, Vite, React Router, Tailwind CSS, Framer Motion, Axios |
| Backend   | Node.js, Express, PostgreSQL (`pg`), JWT, Zod, Helmet, Multer, rate limiting |
| Database  | PostgreSQL (relational schema with migrations & seed) |

---

## 📂 Project structure

```
.
├── client/            # React + Vite SPA (public site + admin dashboard)
│   ├── src/components  # UI primitives, layout and homepage sections
│   ├── src/pages       # HomePage + admin pages
│   └── src/lib         # api client, auth, types, utils, constants
├── server/            # Express + PostgreSQL API
│   └── src
│       ├── db          # schema.sql, migrate.js, seed.js, pool
│       ├── middleware  # auth, validation, uploads, errors
│       └── routes      # REST endpoints
└── package.json       # npm workspaces + dev scripts
```

---

## 🚀 Getting started

### Prerequisites
- Node.js ≥ 18.18
- PostgreSQL ≥ 13 running locally (or a connection string to a managed instance)

### 1. Install dependencies
```bash
npm install
```

### 2. Configure the backend
```bash
cp server/.env.example server/.env
# Edit server/.env: set DATABASE_URL (or PG* vars) and a strong JWT_SECRET.
```

### 3. Create the schema and seed demo data
```bash
npm run db:reset      # migrate (with --reset) + seed
# or individually:
# npm run db:migrate
# npm run db:seed
```

The migrate script will create the database automatically when using discrete
`PG*` variables. If you use `DATABASE_URL`, create the database first
(e.g. `createdb totally_kids`).

### 4. Run in development
```bash
npm run dev           # starts API (:4000) and Vite dev server (:5173)
```
Open http://localhost:5173. The Vite dev server proxies `/api` and `/uploads`
to the backend.

### 5. Production build
```bash
npm run build         # builds the client into client/dist
NODE_ENV=production npm start   # Express serves the API and the built SPA on :4000
```

---

## 🔐 Default admin login (from the seed)

| Email | Password |
|-------|----------|
| `admin@totallykids.ac.zm` | `Admin123!` |

A staff account (`office@totallykids.ac.zm` / `Staff123!`) is also seeded.
**Change these credentials before deploying to production.**

---

## 🗄️ Database schema

Relational tables: `users`, `parents`, `children`, `applications`,
`announcements`, `events`, `bookings`, `reviews`, `gallery`, `enquiries`,
`settings`. See [`server/src/db/schema.sql`](server/src/db/schema.sql).

Highlights:
- Applications link to `parents` and `children`; parents are de-duplicated by email.
- Bookings use a partial unique index on `(visit_date, visit_time)` to prevent double-bookings.
- Reviews carry a moderation `status` and a `is_featured` flag.

---

## 🔌 Key API endpoints

| Method | Endpoint | Access | Purpose |
|--------|----------|--------|---------|
| POST | `/api/auth/login` | public | Admin login |
| GET | `/api/announcements` | public | Active published notices |
| GET | `/api/events` | public | Calendar events |
| POST | `/api/applications` | public | Submit an admission application |
| GET | `/api/bookings/availability?date=` | public | Free time slots |
| POST | `/api/bookings` | public | Book a visit (double-booking safe) |
| GET / POST | `/api/reviews` | public | Approved reviews / submit review |
| GET | `/api/gallery` | public | Gallery images |
| POST | `/api/enquiries` | public | Contact form |
| GET | `/api/analytics` | admin | Dashboard metrics |
| … | admin CRUD on all resources | admin | Managed via the dashboard |

---

## ♿ Accessibility & performance
- Semantic HTML, ARIA roles, keyboard-visible focus rings and a skip-to-content link.
- Honors `prefers-reduced-motion`.
- Lazy-loaded images, code-split assets and gzip-friendly bundles.
