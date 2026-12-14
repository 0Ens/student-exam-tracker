# Deployment (WBS 6.2)

| Part     | Service  | Config                 | Deploys when                    |
| -------- | -------- | ---------------------- | ------------------------------- |
| Database | Supabase | (dashboard)            | -                               |
| API      | Render   | `render.yaml`          | push to `main` and CI passes    |
| Frontend | Vercel   | `frontend/vercel.json` | push to `main`                  |

## 1. Database (Supabase)

1. Create a project (region: Frankfurt, close to Render).
2. **Connect → ORMs / Connection string** gives two addresses:
   - `DATABASE_URL`: transaction pooler, port **6543**, add
     `?pgbouncer=true&connection_limit=1` at the end.
   - `DIRECT_URL`: session pooler, port **5432** (used by `prisma migrate deploy`).
   Use the pooler host (`aws-0-<region>.pooler.supabase.com`), not
   `db.<ref>.supabase.co`, which only works over IPv6.
3. A free project pauses after a week without use; open the dashboard to wake it.

## 2. API (Render)

1. **New → Blueprint**, pick this repository; Render reads `render.yaml`.
2. Enter the values marked `sync: false`: `DATABASE_URL`, `DIRECT_URL`,
   and `CORS_ORIGIN` (the Vercel address, set after step 3).
3. On start, the container checks the settings, runs the migrations and starts
   the server (`npm run start:prod`). The health check is `/api/health`.
4. A free instance sleeps after 15 minutes idle; the first request then takes
   about a minute.

## 3. Frontend (Vercel)

1. **Add New → Project**, import this repository, **Root Directory: `frontend`**.
2. Environment variable `VITE_API_URL` = `https://<render-service>.onrender.com/api`
   (it is read at build time, so redeploy after changing it).
3. Production branch: `main`. `vercel.json` sends every path to `index.html`,
   so links like `/courses/3` work after a page refresh.
4. Put the Vercel address into `CORS_ORIGIN` on Render.

## 4. Check the deployment (WBS 6.3, TC-16)

```bash
cd backend
node scripts/smoke.js https://<render-service>.onrender.com/api https://<vercel-app>.vercel.app
```

It checks health, CORS for the frontend, the frontend page, register, login,
`/me`, adding a course and an exam, the deadlines list, and then deletes the
test course. Every line must say `ok`.
