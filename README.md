# Readium — Full-Stack Blog with a Live Demo Mode

A complete blogging platform built with **React 19 + Vite**, **Express 5**, **MySQL (XAMPP)**, **Sequelize**, **JWT authentication**, **Redux Toolkit**, and **Material UI**.

The deployed frontend is designed to be reviewed **without a backend**: it ships with 15 sample stories, working likes, author/admin dashboards, and browser-persisted create/edit/delete flows. The real API and database run locally with XAMPP when you want the full-stack experience.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/javeriashafiq2008-stack/blog_website)

| Homepage demo | Article page |
| --- | --- |
| ![Readium homepage with sample stories](docs/demo-home.png) | ![Readium article page](docs/demo-article.png) |

| Author studio (demo) | Admin console (demo) |
| --- | --- |
| ![Author dashboard with stats and stories](docs/demo-author.png) | ![Admin console with users and roles](docs/demo-admin.png) |

## Try the deployed demo

Open the Vercel URL and you land on a fully populated journal — no login, backend, or database needed.

| Demo account | Password | What it unlocks |
| --- | --- | --- |
| `alex.reader@readium.demo` | `Demo@Readium1` | Reading, search, likes, profile |
| `jordan.author@readium.demo` | `Demo@Readium1` | Author studio, drafts, create/edit/delete |
| `taylor.admin@readium.demo` | `Demo@Readium1` | Users, roles, all posts, platform stats |

You can also use the **Author view** and **Admin view** buttons in the black demo banner for one-click access.

What reviewers can exercise without a server:

- Browse 15 published stories, filter by 9 categories, search by title/content/author.
- Open any article, like it, copy its link, and load related author details.
- Sign in as an author, create a story (with cover upload), edit it, move it to draft/scheduled, or delete it.
- Sign in as an admin, change roles, inspect all posts, view stats, and delete content.
- Edit the profile and upload a profile photo.
- Everything is stored in `localStorage`; the **Reset** button in the demo banner restores the seed data.

## Features

- **Demo mode that never shows an empty site** — bundled fixtures, local cover art, and automatic fallback when the API is unreachable.
- **Full CRUD blogging** — create, read, update, delete with drafts, scheduled posts, featured flags, tags, and cover images.
- **Role-based access control** — `reader`, `author`, and `admin` roles enforced in middleware, not just hidden in the UI.
- **JWT authentication** — bcrypt password hashing, protected routes, optional auth for public article views.
- **Author studio** — per-author story list, status tabs, reader counts, and a publishing workflow.
- **Admin console** — user management, role changes, all-post moderation, and aggregate metrics.
- **Polished responsive UI** — Material UI theme, responsive grids, editorial cover art, reading progress, and empty/error/loading states.
- **Production-ready deployment config** — Vercel SPA rewrites, static asset caching, and environment-driven API URLs.

## Architecture

```text
┌──────────────────────────────┐        ┌──────────────────────────────┐
│  Browser (React + Vite)      │        │  Express API                 │
│  Deployed on Vercel          │        │  Local, port 3000            │
│                              │        │                              │
│  Demo mode ──────────────┐   │        │  Routes → controllers        │
│  (fixtures + localStorage)│   │  HTTP  │  JWT + role middleware       │
│                          ▼   │ ─────▶ │  Sequelize models            │
│  API mode ───────────────────┼────────┤                              │
└──────────────────────────────┘        └──────────────┬───────────────┘
                                                       │
                                              ┌────────▼────────┐
                                              │ MySQL via XAMPP │
                                              │ 127.0.0.1:3306  │
                                              └─────────────────┘
```

Vercel cannot run a local MySQL/XAMPP server, so the frontend intentionally starts in **demo mode** on a production build that has no `VITE_API_URL`. When the API is available, the same UI uses real data. Read requests also fall back to fixtures automatically if the API is down or returns a 5xx response.

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, Vite 8, React Router 7, Redux Toolkit, Material UI 9, Axios |
| Backend | Node.js, Express 5, Sequelize 6, MySQL 8 / MariaDB (XAMPP), JWT, bcrypt, Multer |
| Storage | MySQL for the API, `localStorage` for demo mode, optional Cloudinary for production uploads |
| Deployment | Vercel (frontend), XAMPP (local backend + database) |

## Run locally with XAMPP

### Prerequisites

- **Node.js 20.19+** and npm (Node 22 LTS recommended; the project is verified on Node 22)
- **XAMPP** with MySQL running (Apache is optional; phpMyAdmin is handy)
- The default XAMPP MySQL settings are used: host `127.0.0.1`, port `3306`, user `root`, empty password

### 1. Start MySQL

Open the **XAMPP Control Panel** and press **Start** next to **MySQL**. If you changed the MySQL port, note it for `.env`.

### 2. Set up the backend

```bash
cd backend
npm install
copy .env.example .env      # Windows (macOS/Linux: cp .env.example .env)
npm run db:setup            # creates the database, tables and demo content
npm run dev                 # http://localhost:3000
```

`db:setup` is idempotent: it creates the database named in `.env` if needed, syncs the Sequelize models, and seeds the demo accounts and stories.

Useful database commands:

```bash
npm run db:check                 # print users, post counts and demo accounts
npm run db:setup -- --reset      # wipe only @readium.demo data and reseed
npm run db:setup -- --no-seed    # create/sync tables without demo content
npm run seed:demo                # seed only if demo users are missing
```

`backend/.env` defaults are already aligned with XAMPP:

```env
PORT=3000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=
DB_NAME=my_DB
JWT_SECRET=mysecretkey
DB_SYNC_ALTER=false
CLIENT_ORIGIN=http://localhost:5173,http://127.0.0.1:5173,http://[::1]:5173
```

> Use `127.0.0.1` rather than `localhost` for MySQL. On current Node versions, `localhost` can resolve to IPv6 (`::1`) while XAMPP's MySQL listens on IPv4.

### 3. Start the frontend

```bash
cd frontend
npm install
copy .env.example .env      # optional: local API URL and demo-mode setting
npm run dev                 # http://localhost:5173
```

The default `VITE_API_URL` is `http://localhost:3000/blogapp`, so the frontend talks to your XAMPP-backed API in development. Stop the backend and refresh: reads fall back to sample content automatically.

### 4. Sign in

Use any seeded demo account with password `Demo@Readium1`, or register a new reader account. Author demo: `jordan.author@readium.demo`. Admin demo: `taylor.admin@readium.demo`.

## Demo mode in detail

Mode resolution, highest priority first:

1. URL flag `?demo=1` forces demo mode for the tab, `?demo=0` forces API mode.
2. `VITE_DEMO_MODE=true` or `VITE_DEMO_MODE=false`.
3. Automatic:
   - **Production build without `VITE_API_URL`** → demo mode immediately (the Vercel case).
   - **Development** → API mode; if the API is unreachable or returns 5xx, the next read falls back to demo and the banner explains what happened.

Relevant environment variables:

| Variable | Where | Purpose | Default |
| --- | --- | --- | --- |
| `VITE_API_URL` | `frontend/.env` / Vercel | API base URL, e.g. `http://localhost:3000/blogapp` | `http://localhost:3000/blogapp` |
| `VITE_DEMO_MODE` | `frontend/.env` / Vercel | `auto`, `true`, or `false` | `auto` |
| `DB_HOST` | `backend/.env` | MySQL host | `127.0.0.1` |
| `DB_PORT` | `backend/.env` | MySQL port | `3306` |
| `DB_USERNAME` / `DB_PASSWORD` | `backend/.env` | MySQL credentials | `root` / empty |
| `DB_NAME` | `backend/.env` | Database name | `my_DB` |
| `JWT_SECRET` | `backend/.env` | Token signing secret | change for anything public |
| `CLIENT_ORIGIN` | `backend/.env` | Comma-separated CORS origins | local Vite URLs |

Demo behaviour:

- **Reads and login** can fall back to fixtures after a network/server failure.
- **Writes** use fixtures only when demo mode is already active; a failed real save is never silently written to the browser.
- Demo sessions use a `demo.` token, separate from real JWTs.
- Demo data is versioned in `localStorage` under `readium.demo.v1`; use the banner's **Reset** button to restore it.
- The fixtures include 15 published stories, 2 drafts, 1 scheduled post, 4 users, and 10 self-hosted abstract cover images (no remote image host required).

## Deploy the frontend to Vercel

### Option A — recommended (Root Directory = `frontend`)

1. Push this repository to GitHub.
2. In Vercel, **Add New → Project** and import the repository.
3. Set **Root Directory** to `frontend`.
4. Framework preset: **Vite**. Build command `npm run build`, output directory `dist`.
5. Do **not** add environment variables if you want the demo. Click **Deploy**.
6. `frontend/vercel.json` adds the SPA rewrite (`/blogs/:id`, `/author`, `/admin`, and direct refreshes all load the app) and long-lived caching for hashed assets.

### Option B — import the repository root

The root `vercel.json` already contains the build wiring:

```json
{
  "installCommand": "cd frontend && npm ci",
  "buildCommand": "cd frontend && npm run build",
  "outputDirectory": "frontend/dist",
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

Import the repo without changing the Root Directory and Vercel will build the frontend from `frontend/`.

### Connecting a hosted backend later

Set `VITE_API_URL` in **Vercel → Project → Settings → Environment Variables**, then redeploy. Example: `https://readium-api.example.com/blogapp`. A production build with `VITE_API_URL` uses the API instead of starting in demo mode. Never put MySQL credentials or Cloudinary secrets in `VITE_*` variables — those are compiled into the browser bundle.

> XAMPP is for local development. To host the API publicly you need a Node host plus a reachable MySQL database (or a managed MySQL service). The frontend demo remains fully functional without one.

## API reference

Base URL: `http://localhost:3000/blogapp`

| Method | Endpoint | Access |
| --- | --- | --- |
| `GET` | `/health` | Public — API + database status |
| `POST` | `/users/register` | Public |
| `POST` | `/users/login` | Public |
| `GET` | `/users/me` | Authenticated |
| `PUT` | `/users/profile` | Authenticated |
| `PUT` | `/users/uploads` | Authenticated — multipart `image` |
| `GET` | `/users/` | Admin |
| `PUT` / `DELETE` | `/users/:id` | Admin (or self, where allowed) |
| `GET` | `/blogs` | Public — published only, supports `category`, `search`, `featured`, `authorId` |
| `GET` | `/blogs/:id` | Public — id or slug; views increment |
| `POST` | `/blogs/:id/like` | Public |
| `GET` | `/blogs/mine` | Author / Admin |
| `POST` | `/blogs` | Author / Admin — multipart `coverImage` |
| `PATCH` / `DELETE` | `/blogs/:id` | Owner or Admin |
| `GET` | `/blogs/stats` | Admin |
| `GET` | `/blogs/admin/all` | Admin |

## Project structure

```text
Blog website/
├── backend/
│   ├── Controllers/          # user + blog business logic
│   ├── Routes/               # Express routers
│   ├── middleware/           # JWT auth, RBAC, optional auth, uploads
│   ├── model/                # Sequelize User + Blog models
│   ├── config/               # database connection + associations
│   ├── scripts/              # db:setup, db:check, demo seeder
│   ├── uploads/demo/         # self-hosted seeded cover art
│   ├── app.cjs               # Express app, CORS, health, static uploads
│   └── server.cjs            # startup, DB sync, clear error messages
├── frontend/
│   ├── public/demo/covers/   # generated demo cover art
│   ├── scripts/              # cover generator + demo smoke test
│   ├── src/
│   │   ├── Components/       # pages, dashboards, forms, header/footer
│   │   ├── demo/             # fixtures, localStorage API, mode resolution
│   │   ├── services/         # API ↔ demo routing layer
│   │   └── utils/            # image URL + user helpers
│   ├── vercel.json           # SPA rewrites for Root Directory = frontend
│   └── .env.example
├── docs/                     # screenshots used above
├── vercel.json               # deploy config when importing the repo root
└── README.md
```

## Quality checks

```bash
# frontend
cd frontend
npm run lint          # ESLint, zero warnings/errors
npm run test:demo     # 9-check headless test of the demo API
npm run build         # production build

# backend
cd backend
npm run db:check      # verify XAMPP connection + seeded data
```

The backend was also smoke-tested against a real MySQL test database: health, public list, author login, author dashboard, create, edit, like, delete, admin protection, and admin stats. The production build was rendered in headless Edge at 1440 px; the screenshots above come from that run.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| `ECONNREFUSED 127.0.0.1:3306` | Start **MySQL** in the XAMPP Control Panel. Check `DB_PORT` if you changed it. |
| `ER_ACCESS_DENIED_ERROR` | XAMPP defaults to user `root` with an empty password. Update `DB_USERNAME` / `DB_PASSWORD`. |
| `ER_BAD_DB_ERROR` | Run `npm run db:setup` from `backend/`; it creates the database if the user has permission. |
| `localhost` connects but the app cannot reach MySQL | Use `DB_HOST=127.0.0.1` to avoid IPv6 resolution. |
| `EADDRINUSE` / port 3000 already in use | Another app is using 3000. Stop it, or set `PORT=3001` in `backend/.env` **and** `VITE_API_URL=http://localhost:3001/blogapp` in `frontend/.env`, then restart both processes. |
| Frontend shows sample stories while the backend is running | The API was unreachable or returned 5xx. Check the browser console, the `/blogapp/health` endpoint, and `VITE_API_URL`. |
| CORS error in the browser | Add the frontend origin to `CLIENT_ORIGIN` in `backend/.env` and restart the API. |
| Uploaded image is not visible | Ensure `backend/uploads` exists and the API is running; the URL is served from `/uploads/...`. In demo mode uploads are stored as resized data URLs in `localStorage`. |
| Vercel deploy shows no stories | Deploy without `VITE_API_URL` (demo mode), or set it to a reachable API URL. |
| Direct URL on Vercel returns 404 | Keep the included `vercel.json` rewrites for the project root you chose. |

## Security notes

- Passwords are hashed with bcrypt; JWTs are signed with `JWT_SECRET` and expire after 7 days.
- Authorization is enforced on the server for every protected route.
- Uploads validate MIME type and enforce a 5 MB limit; secrets stay server-side unless Cloudinary is configured.
- The demo's client-side authentication is **not a security boundary** — it exists so reviewers can explore a deployed frontend without infrastructure. It never protects real data.
- Change `JWT_SECRET` and the default MySQL credentials before exposing the API beyond localhost.
