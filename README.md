# Evently

[![CI](https://github.com/nyunja/evently/actions/workflows/main.yml/badge.svg)](https://github.com/nyunja/evently/actions/workflows/main.yml)

Evently is a full-stack event discovery and booking platform. Attendees browse and filter events, pick seats, and pay from a wallet balance. Admins approve events, review platform statistics, manage users, and check attendees in with QR codes. Notifications are pushed to the browser in real time over WebSockets.

It is built as a TypeScript monorepo on the PERN stack: **P**ostgreSQL, **E**xpress, **R**eact, and **N**ode.js.

## Table of contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Getting started](#getting-started)
- [Configuration](#configuration)
- [Scripts](#scripts)
- [API overview](#api-overview)
- [Real-time notifications](#real-time-notifications)
- [Project structure](#project-structure)
- [Testing and quality](#testing-and-quality)
- [Deployment](#deployment)
- [Known issues](#known-issues)
- [Contributing](#contributing)
- [Documentation](#documentation)
- [License](#license)

## Features

**For attendees**
- Browse events with search, category, price, and date filters, in list or map view.
- Event pages with ticket quantity, optional extras, and seat selection.
- Ticket holds: selected seats are reserved for 10 minutes while checkout completes.
- Wallet checkout. Totals are computed on the server from the event and extras catalogue, never from client input.
- Add events to a calendar as `.ics` files or Google Calendar links.
- Favorites, personalised recommendations, and a profile with booking history and QR tickets.
- M-Pesa STK Push integration (Daraja sandbox by default).

**For admins**
- Dashboard with platform statistics and revenue.
- Approve or reject submitted events.
- User listing.
- QR code check-in for attendees.

**Platform**
- Real-time notifications for booking confirmations, event status changes, and new events.
- Concurrency-safe bookings: seat and balance rows are locked with `SELECT ... FOR UPDATE` inside a transaction.
- Idempotency keys on booking requests, so network retries cannot double-charge.
- Zod schema validation on every route that accepts input.
- Short-lived JWT access tokens (15 minutes) and rotating refresh tokens (7 days), with bcrypt password hashing.

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, React Router 6, Axios, Leaflet, Lucide icons |
| Backend | Node.js 20, Express 4, TypeScript (ESM), PostgreSQL, node-pg-migrate, Zod, jsonwebtoken, bcryptjs, `ws` |
| Tooling | npm workspaces, ESLint, Docker, Docker Compose, Nginx, GitHub Actions |

## Architecture

- **`frontend/`** is a single-page app. It calls the API over HTTP at `/api` and holds one WebSocket connection for notifications.
- **`backend/`** is an Express API. The WebSocket server runs on the same HTTP server and authenticates with the access token.
- **PostgreSQL** holds all state. The schema is versioned with node-pg-migrate migrations in `backend/migrations/`.

## Getting started

### Prerequisites

- **Node.js 20** or later (CI and the Docker images use Node 20). npm ships with Node and supports workspaces.
- **PostgreSQL 15** or later, or Docker to run the database in a container.
- **OpenSSL** (optional, used to generate secrets).

### 1. Clone and install

```bash
git clone https://github.com/nyunja/evently.git
cd evently
npm install   # installs the root, frontend, and backend workspaces
```

### 2. Configure the backend

```bash
cp backend/.env.example backend/.env
```

Set `DATABASE_URL` and generate two different JWT secrets. The API refuses to start unless both are set, each is at least 32 characters, and they differ:

```bash
openssl rand -hex 32   # JWT_ACCESS_SECRET
openssl rand -hex 32   # JWT_REFRESH_SECRET
```

See [Configuration](#configuration) for every variable.

### 3. Set up the database

```bash
npm run migrate up --workspace=backend
```

### 4. Load sample data (optional)

Seeds are for local development only. They replace existing events and related data.

```bash
# Sample events. Clears events, event extras, seats, bookings, and favorites first.
npm run seed --workspace=backend

# Demo accounts: admin@evently.com and user@evently.com.
# Passwords are defined in backend/src/seeds/userSeed.ts. Also replaces events.
npm run build --workspace=backend
cd backend && node dist/seeds/userSeed.js && cd ..
```

Public registration always creates regular users. To make an account an admin, promote it in the database and log in again so the new token carries the role:

```sql
UPDATE users SET role = 'admin' WHERE email = 'you@example.com';
```

### 5. Start the app

```bash
npm run dev
```

- Web app: http://localhost:5173 (Vite dev server, proxies `/api` to the API)
- API: http://localhost:5000 (health check at `/health`)

### Running with Docker

Docker Compose starts PostgreSQL, the API, and the web app. Compose reads `backend/.env`, so set the JWT secrets there first.

```bash
cp backend/.env.example backend/.env
docker compose up --build
```

| Service | URL |
| --- | --- |
| Web app | http://localhost:3000 |
| API | http://localhost:5000 |
| PostgreSQL | localhost:5433 (dev credentials in `docker-compose.yml`) |

Migrations run each time the backend container starts. They only apply migrations that have not run yet, so existing data is kept. Sample data is never loaded automatically. To seed a fresh database, run these once:

```bash
docker compose exec backend npm run seed                  # sample events; replaces events, bookings, and favorites
docker compose exec backend node dist/seeds/userSeed.js   # demo accounts; also replaces events
```

Data is stored in the `postgres_data` volume. `docker compose down` keeps it, and `docker compose down -v` deletes it.

## Configuration

### Backend (`backend/.env`)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `DATABASE_URL` | Yes | — | PostgreSQL connection string. Migrations read it. When it is set, the API connects with SSL (`rejectUnauthorized: false`). |
| `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_NAME`, `DB_PORT` | No | — | Used by the API only when `DATABASE_URL` is unset. The connection does not use SSL. |
| `PORT` | No | `5000` | API port. |
| `JWT_ACCESS_SECRET` | Yes | — | Signs access tokens. At least 32 characters, and different from the refresh secret. |
| `JWT_REFRESH_SECRET` | Yes | — | Signs refresh tokens. At least 32 characters, and different from the access secret. |
| `ALLOW_MOCK_TOPUP` | No | unset | Set to `true` to enable the demo wallet top-up endpoint. Keep unset in production. |
| `MAX_MOCK_TOPUP` | No | `1000` | Largest amount a single demo top-up can add. |
| `MPESA_CONSUMER_KEY` | For M-Pesa | — | Daraja consumer key. |
| `MPESA_CONSUMER_SECRET` | For M-Pesa | — | Daraja consumer secret. |
| `MPESA_BUSINESS_CODE` | No | `174379` | Business shortcode (Daraja sandbox default). |
| `MPESA_PASSKEY` | For M-Pesa | sandbox passkey in code | Daraja passkey. Set it explicitly outside the sandbox. |
| `MPESA_CALLBACK_URL` | For M-Pesa | placeholder | Public HTTPS URL that receives `POST /api/mpesa/callback`. |

### Frontend

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `VITE_API_URL` | No | `http://localhost:5000/api` | API base URL. `/api` is appended if missing. Inlined at build time. |

## Scripts

Run these from the repository root.

| Command | Description |
| --- | --- |
| `npm run dev` | Start the API and the web app together. |
| `npm run build` | Build the backend (TypeScript to `dist/`) and the frontend (Vite to `dist/`). |
| `npm run lint --workspace=frontend` | Run ESLint on the frontend. |
| `npm run dev --workspace=backend` | Start the API with hot reload (`tsx watch`). |
| `npm run start --workspace=backend` | Run the compiled API. Build first. |
| `npm run migrate up --workspace=backend` | Apply pending database migrations. |
| `npm run seed --workspace=backend` | Load sample events (see [Getting started](#4-load-sample-data-optional)). |
| `npm run preview --workspace=frontend` | Serve the production frontend build locally. |

## API overview

All routes are under `/api`. Send a token as `Authorization: Bearer <accessToken>`.

| Area | Endpoints | Access |
| --- | --- | --- |
| Health | `GET /health` | Public |
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/logout`, `GET /api/auth/me` | Public, except `me` |
| Events | `GET /api/events`, `GET /api/events/:id`, `GET /api/events/:id/recommended` | Public |
| Events (write) | `POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id`, `PATCH /api/events/:id/status` | Signed in; `status` changes are admin-only |
| Bookings | `POST /api/bookings/reserve`, `POST /api/bookings`, `GET /api/bookings/my` | Signed in |
| Users | `GET /api/users/profile`, `PATCH /api/users/profile`, `POST /api/users/topup` | Signed in; top-up needs `ALLOW_MOCK_TOPUP` |
| Favorites | `GET /api/favorites`, `POST /api/favorites/toggle` | Signed in |
| Notifications | `GET /api/notifications`, `PUT /api/notifications/:id/read`, `PUT /api/notifications/read-all` | Signed in |
| M-Pesa | `POST /api/mpesa/stkpush`, `POST /api/mpesa/callback` | `stkpush` signed in; `callback` is called by Safaricom |
| Admin | `GET /api/admin/stats`, `GET /api/admin/users`, `POST /api/admin/check-in` | Admin role |

Errors are JSON with a human-readable `error` string. Validation failures also include a `details` array:

```json
{
  "error": "Validation failed: email: Invalid email address",
  "details": [{ "field": "email", "message": "Invalid email address" }]
}
```

## Real-time notifications

Connect to the API host with the access token in the query string:

```
ws://localhost:5000/?token=<accessToken>
```

Messages are JSON. The server sends `{ "type": "welcome" }` on connect, then `{ "type": "notification", "data": { ... } }` for each notification. A notification's own `type` field, such as `event` for new-event alerts, categorises it.

## Project structure

```
.
├── backend/
│   ├── Dockerfile
│   ├── migrations/          # node-pg-migrate schema migrations
│   ├── scripts/             # Manual checks; need a running API and seeded data
│   └── src/
│       ├── config/          # Database pool and JWT secret loading
│       ├── controllers/     # Request handlers
│       ├── middleware/      # Authentication, Zod validation, error handler
│       ├── models/          # SQL queries and transactions
│       ├── routes/          # Express routers
│       ├── seeds/           # Sample data scripts
│       ├── services/        # Auth and WebSocket notification services
│       └── index.ts         # Application entry point
├── frontend/
│   ├── Dockerfile
│   └── src/
│       ├── components/      # Shared UI components
│       ├── context/         # React Context providers (events, user, notifications)
│       ├── hooks/           # Reusable hooks
│       ├── pages/           # Route-level screens
│       ├── services/        # Axios API client
│       └── utils/           # Calendar export helpers
├── docs/                    # Style guide and testing report
├── .github/workflows/       # CI pipeline
└── docker-compose.yml
```

## Testing and quality

- **CI** runs on pushes and pull requests to `main`. It lints the frontend, type-checks and builds the backend, and builds the frontend.
- **Automated tests** are not yet implemented. `backend/scripts/` holds manual checks, such as race-condition and validation probes. They run against a live API and a seeded database, so run them locally rather than in CI.
- **Manual QA** results and remediation status are recorded in [`docs/user-testing-report.md`](docs/user-testing-report.md).

## Deployment

The repository includes Dockerfiles and a Compose file for a single-host deployment. Before exposing an instance publicly:

- Set both JWT secrets to unique random values. Rotating them logs every user out.
- Leave `ALLOW_MOCK_TOPUP` unset until a real payment provider verifies funds.
- Set `MPESA_PASSKEY` and `MPESA_CALLBACK_URL` explicitly. The code falls back to sandbox values otherwise.
- Replace the Compose database password. Do not run the seed commands against a database that holds real data.
- Serve the API and web app over HTTPS.

## Known issues

These are tracked in [`docs/user-testing-report.md`](docs/user-testing-report.md) or were found during review:

- Events created by non-admin users are approved automatically (`backend/src/controllers/eventController.ts`), which bypasses the admin approval queue.
- Infinite scroll on the events page does not load later pages.
- Checkout parameters are lost when a signed-out user logs in partway through checkout.
- Card and mobile payment paths charge the wallet balance rather than a payment provider.
- Setting `DATABASE_URL` turns on SSL for the API connection, so a local PostgreSQL server without SSL support will refuse the connection. Use an SSL-enabled database, or use the `DB_*` variables for the API.

## Contributing

1. Branch from `main`.
2. Use [Conventional Commits](https://www.conventionalcommits.org/), as in the existing history (for example `feat(bookings): ...` or `fix(auth): ...`).
3. Before opening a pull request, run `npm run lint --workspace=frontend` and `npm run build`.

## Documentation

- [`gemini.md`](gemini.md): project overview, feature status, and roadmap.
- [`docs/style-guide.md`](docs/style-guide.md): UI conventions and Tailwind patterns.
- [`docs/user-testing-report.md`](docs/user-testing-report.md): end-to-end test report and remediation status.

## License

No license has been selected yet, and no `LICENSE` file has been added. Until one is added, all rights are reserved by the copyright holder.
