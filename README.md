# Student Exam & Course Tracker

Web application for tracking courses, exams, deadlines and grades (SWE488 implementation project).

## Structure

- `backend/` - Node.js + Express REST API (Prisma + PostgreSQL, JWT auth, Zod validation)
- `frontend/` - React (Vite) single page app
- `docs/` - API contract (`openapi.yaml`), page flow and wireframes, test plan
- `.github/workflows/ci.yml` - lint, tests and build on every push and pull request

## Requirements

- Node.js 22
- npm 10
- Docker (for the local PostgreSQL database)

## Running locally

Database (PostgreSQL 16 on localhost:5432, with `exam_tracker` and `exam_tracker_test`):

```bash
docker compose up -d db
```

> Moving from SQLite: an older `backend/.env` still has `DATABASE_URL="file:./dev.db"`.
> Copy the `DATABASE_URL` and `DIRECT_URL` lines from `backend/.env.example` into it,
> then run `npm run db:migrate`. The old `prisma/*.db` files can be deleted.

Backend (http://localhost:4000):

```bash
cd backend
cp .env.example .env
npm install
npm run db:migrate
npm run dev
```

Frontend (http://localhost:5173):

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

## Run with Docker

`docker compose up --build` starts PostgreSQL and the API together (http://localhost:4000).

The backend image (`backend/Dockerfile`) can also run on its own against any PostgreSQL database:

```bash
docker build -t exam-tracker-api backend
docker run -p 4000:4000 -e DATABASE_URL=<postgresql://...> -e DIRECT_URL=<postgresql://...> -e JWT_SECRET=<at least 32 characters> -e CORS_ORIGIN=http://localhost:5173 exam-tracker-api
```

The container runs the database migrations at startup and has a health check on `/api/health`.

### Production settings

| Variable         | Example                                                            | Note                                                              |
| ---------------- | ------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `NODE_ENV`       | `production`                                                       | Set in the image                                                  |
| `PORT`           | `4000`                                                             | Set in the image                                                  |
| `DATABASE_URL`   | `postgresql://...:6543/postgres?pgbouncer=true&connection_limit=1` | Required. On Supabase: the transaction pooler                     |
| `DIRECT_URL`     | `postgresql://...:5432/postgres`                                   | Required. Used by the migrations. On Supabase: the session pooler |
| `JWT_SECRET`     | random text, 32+ characters                                        | Required, the server stops without it                             |
| `JWT_EXPIRES_IN` | `1d`                                                               | Optional                                                          |
| `CORS_ORIGIN`    | `https://<frontend>.vercel.app`                                    | Required in production, can be a comma list                       |

With `NODE_ENV=production` the server checks these values at startup and stops with a clear message when a database address is missing or not PostgreSQL, when the secret is the example value or too short, or when `CORS_ORIGIN` is missing or `*`.

## Tests

```bash
cd backend && npm test -- --coverage
cd frontend && npm test
```

Backend tests use a separate PostgreSQL database (`exam_tracker_test`, created by `docker compose up -d db`) that is reset before each run. Set `TEST_DATABASE_URL` to use another one.

## Features so far

| Feature                             | Status |
| ----------------------------------- | ------ |
| Register, login, logout (FR1)       | Done   |
| Courses: add, edit, delete (FR2)    | Done   |
| Exams, quizzes, assignments (FR3)   | Done   |
| Dashboard with deadlines (FR4)      | Done   |
| Course average and GPA (FR5)        | Done   |
| Search and filter (FR6)             | Done   |
| Users only see their own data (FR7) | Done   |

## Branches

- `main` - stable, updated at the end of each milestone
- `develop` - integration branch
- `feature/<name>` - one branch per task, merged into `develop` with `--no-ff`
