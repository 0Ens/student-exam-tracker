# Student Exam & Course Tracker

Web application for tracking courses, exams, deadlines and grades (SWE488 implementation project).

## Structure

- `backend/` - Node.js + Express REST API (Prisma + PostgreSQL, JWT auth, Zod validation)
- `frontend/` - React (Vite) single page app
- `e2e/` - Cypress end-to-end tests
- `docs/` - project documents:
  - `openapi.yaml` - API reference (every endpoint, request and response)
  - `page-flow.md` - page flow and wireframes
  - `test-plan.md` - test cases TC-01 to TC-16 and their status
  - `manual-test.md` - manual checklist before a release
  - `deployment.md` - Supabase, Render and Vercel setup
- `.github/workflows/ci.yml` - lint, tests, build, end-to-end tests and a Docker check on every push and pull request
- `render.yaml`, `frontend/vercel.json` - deployment settings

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

Backend tests use a separate PostgreSQL database (`exam_tracker_test`, created by `docker compose up -d db`) that is reset before each run. Set `TEST_DATABASE_URL` to use another one; its name must contain "test".

End-to-end tests (Cypress) need the backend and the frontend running (see "Running locally"):

```bash
cd e2e
npm install
npm run cy:run    # headless
npm run cy:open   # with the Cypress window
```

Set `CYPRESS_BASE_URL` when the frontend is not on http://localhost:5173.

## API

The API is under `/api`. All endpoints except `/health`, `/auth/register` and `/auth/login` need the header `Authorization: Bearer <token>` (the token comes from login or register). Errors have the form `{ "error": "message" }`, with `details` for validation errors.

| Method           | Path                                  | Purpose                                     |
| ---------------- | ------------------------------------- | ------------------------------------------- |
| GET              | `/health`                             | Health check                                |
| POST             | `/auth/register`, `/login`            | Create an account / log in, returns a token |
| GET              | `/auth/me`                            | The logged-in user                          |
| GET, POST        | `/courses`                            | List / add courses                          |
| GET, PUT, DELETE | `/courses/{id}`                       | One course                                  |
| GET, POST        | `/courses/{id}/exams`                 | Exams of a course                           |
| GET              | `/courses/{id}/grade`                 | Average and letter of a course              |
| GET              | `/exams?q=&courseId=&type=&from=&to=` | Search and filter                           |
| GET, PUT, DELETE | `/exams/{id}`                         | One exam                                    |
| GET              | `/grades`                             | All course averages and the GPA             |
| GET              | `/deadlines`                          | Upcoming and overdue items                  |

The full contract with request and response bodies is in [`docs/openapi.yaml`](docs/openapi.yaml); open it in https://editor.swagger.io to read it.

## Deployment

The database is on Supabase, the API on Render (`render.yaml`) and the frontend on Vercel. A push to `main` deploys both after CI passes. Setup steps and the smoke test: [`docs/deployment.md`](docs/deployment.md).

## Features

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
