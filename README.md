# TechVerse Hub

**Learn. Build. Connect. Grow.**
**~ Pavitr Swain · Founder**

A technology community and career development platform for students, freshers,
working professionals and enthusiasts — learning roadmaps, AI tools, verified
jobs, community discussions, project showcase, resources and events.

## Stack

- **Frontend:** React + Vite + TypeScript + Tailwind CSS + React Router + Lucide
- **Backend:** FastAPI + Pydantic, modular routers under `/api/v1`, JWT auth,
  role-based access (guest/member/contributor/moderator/admin)
- **Database:** MongoDB Atlas via Motor. Without `MONGODB_URI` the API runs on
  a seeded in-memory store for local development and tests.
- **Free hosting:** Vercel (frontend) + Render (backend) + MongoDB Atlas M0

## Repository structure

```text
techverse-hub-production/
  frontend/            React app (deploy root on Vercel)
  backend/             FastAPI app (deploy root on Render)
    app/routers/       auth, users, roadmaps, ai-tools, jobs, discussions,
                       comments, projects, resources, events,
                       notifications, admin, analytics
    tests/             API tests (pytest)
  .github/workflows/   CI: backend tests + frontend build
  render.yaml          Render blueprint for the backend
```

## Run locally

Backend (http://localhost:8000, docs at `/docs`):

```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # optional locally; in-memory DB if MONGODB_URI empty
uvicorn app.main:app --reload --port 8000
```

Frontend (http://localhost:5173):

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Create the first admin: set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in the backend
environment and restart the API. The admin user is created on startup if absent.

## Tests

```bash
cd backend && python -m pytest tests -q
cd frontend && npm run build
```

## Deploy free (Vercel + Render + MongoDB Atlas)

1. Push this folder to a GitHub repository.
2. **MongoDB Atlas:** create a free M0 cluster, a database user, and allow
   network access. Copy the connection string.
3. **Render:** New → Blueprint (uses `render.yaml`) or Web Service with root
   directory `backend`, build `pip install -r requirements.txt`, start
   `uvicorn app.main:app --host 0.0.0.0 --port $PORT`. Set env vars from
   `backend/.env.example` (`MONGODB_URI`, `JWT_SECRET_KEY`, `ADMIN_EMAIL`,
   `ADMIN_PASSWORD`, `CORS_ORIGINS`).
4. **Vercel:** Import the repo, root directory `frontend`, framework Vite.
   Set `VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api/v1`.
5. Set backend `CORS_ORIGINS` to your Vercel URL and redeploy the backend.
6. Custom domain (e.g. `techversehub.in`): buy the domain from a registrar,
   add it in Vercel → Domains, and create the DNS records Vercel shows.
   A `.in` domain is not free; the `*.vercel.app` URL is.

Free-tier notes: Render free services sleep after ~15 minutes idle (first
request takes ~1 minute), Atlas M0 is 512 MB, Vercel Hobby is for
personal/non-commercial use.

## Integrity rules

- **No fake jobs.** Sample listings are labelled `SAMPLE`, have no application
  URL, and real jobs publish only after admin verification of source + link,
  with source and last-verified date shown.
- Sample discussions/projects/events are labelled as sample data.
- Secrets live only in backend environment variables, never in frontend code.
- Google OAuth, email, GitHub and Cloudinary activate with your own credentials
  (see `backend/.env.example`); the UI does not claim they work before that.
