# ACME Salary Management

Incubyte assessment: a salary-management web app for ACME’s HR Manager. Manage ~10,000 employees across multiple countries (CRUD, search, filters, salary history) and answer “how does the org pay people?” with insights (org-wide USD, per-country local currency, job title, department).

Built in one day with TDD. Deliberately not production-grade — omissions are documented.

![Insights dashboard](docs/screenshots/insights.png)

![Employees directory](docs/screenshots/employees.png)

## Stack

| Layer | Choice |
|---|---|
| Backend | NestJS (TypeScript), TypeORM, PostgreSQL |
| Frontend | React + Vite, Mantine, TanStack Query, Recharts |
| Tests | Jest + Supertest (API), Vitest + RTL + MSW (UI), Playwright (journeys) |

## Prerequisites

- **Node 26** (see `.nvmrc`; `nvm use`) — NestJS 12 needs Node ≥ 24.9
- **PostgreSQL** in Docker container `postgres-con` (`postgres:latest`)
  - Host port **5431** → container 5432
  - User `postgres`; create DBs `salary_management` and `salary_management_test`
- Password lives only in `backend/.env` (never commit it)

## Quick start

```bash
nvm use
npm run install:all

cp backend/.env.example backend/.env   # set DATABASE_PASSWORD (or Neon values + DATABASE_SSL=true)
cp backend/.env.test.example backend/.env.test # local Docker for integration tests
cp frontend/.env.example frontend/.env # optional; defaults to /api

npm run migration:run
npm run seed
npm run dev
```

| URL | What |
|---|---|
| http://localhost:5173 | App (Vite proxies `/api` → Nest) |
| http://localhost:3000/api/docs | Swagger |
| http://localhost:3000/api/health | Health check |

`npm run dev` starts **API + web together** via `concurrently`.

## Useful commands (from repo root)

| Command | Purpose |
|---|---|
| `npm run dev` | Backend (`start:dev`) + frontend (`vite`) |
| `npm run seed` | Truncate + insert 10,000 deterministic employees |
| `npm run migration:run` | Apply TypeORM migrations |
| `npm test` | Backend unit + frontend unit/component tests |
| `npm run test:backend:e2e` | API integration tests (needs `salary_management_test`) |
| `npm run test:e2e` | Playwright journeys (re-seeds, starts Nest + Vite if needed) |
| `npm run build` | Build backend and frontend |
| `npm run lint` | Lint both packages |

Package-local scripts still work under `backend/` and `frontend/`.

## Deploy to Cloud Run

One container serves both the API (`/api`) and the built React app, so there is one URL and no CORS. The database is Neon (see D-27); migrations and seed are run once from your machine, never on container start.

**Try the image locally first** (uses `backend/.env`):

```bash
npm run docker:build
npm run docker:run          # http://localhost:8080
```

**One-time setup** (needs the [gcloud CLI](https://cloud.google.com/sdk/docs/install) and the Artifact Registry, Cloud Run and Secret Manager APIs enabled):

```bash
export PROJECT_ID=<your-gcp-project-id>
export REGION=asia-southeast1          # same region as the Neon database (Singapore)
export REPO=salary-management

gcloud auth login
gcloud config set project $PROJECT_ID
gcloud artifacts repositories create $REPO --repository-format=docker --location=$REGION
gcloud auth configure-docker $REGION-docker.pkg.dev

# Database password as a secret, readable by Cloud Run's default service account
printf '%s' '<neon-password>' | gcloud secrets create db-password --data-file=-
PROJECT_NUMBER=$(gcloud projects describe $PROJECT_ID --format='value(projectNumber)')
gcloud secrets add-iam-policy-binding db-password \
  --member="serviceAccount:${PROJECT_NUMBER}-compute@developer.gserviceaccount.com" \
  --role=roles/secretmanager.secretAccessor
```

**Every deploy:**

```bash
export IMAGE=$REGION-docker.pkg.dev/$PROJECT_ID/$REPO/app:$(git rev-parse --short HEAD)

docker build --platform linux/amd64 -t $IMAGE .
docker push $IMAGE

gcloud run deploy salary-management \
  --image $IMAGE \
  --region $REGION \
  --allow-unauthenticated \
  --memory 512Mi --cpu 1 --min-instances 0 --max-instances 2 \
  --set-env-vars "DATABASE_HOST=<neon-pooler-host>,DATABASE_PORT=5432,DATABASE_USER=neondb_owner,DATABASE_NAME=neondb,DATABASE_SSL=true" \
  --set-secrets "DATABASE_PASSWORD=db-password:latest"
```

Use Neon's **pooled** host (`…-pooler…`) on Cloud Run. Cloud Run sets `PORT`; the image already serves the frontend from `CLIENT_DIR=/app/client`. The app has no authentication, so anyone with the URL can edit data.

## Docs

| Doc | Purpose |
|---|---|
| [`AGENTS.md`](AGENTS.md) | Project entry for humans/AI |
| [`docs/01-requirements.md`](docs/01-requirements.md) | Scope and persona |
| [`docs/02-architecture.md`](docs/02-architecture.md) | Modules, data model, API |
| [`docs/03-decision-log.md`](docs/03-decision-log.md) | Decisions and trade-offs |
| [`docs/04-testing-strategy.md`](docs/04-testing-strategy.md) | Test layers and TDD |
| [`docs/05-implementation-plan.md`](docs/05-implementation-plan.md) | Phased checklist |
| [`docs/06-ai-usage.md`](docs/06-ai-usage.md) | How AI was used |
| [`docs/prompts/`](docs/prompts/) | Verbatim prompt log per phase |

## Demo notes

- Seed is deterministic (same `EMP-00001`, same insights shape each run).
- No authentication (single-persona assessment).
- Org-wide money uses a **static USD exchange-rate snapshot** (dated in the UI).
- Playwright UI mode: `cd frontend && npm run test:e2e:ui`

## Out of scope (intentional)

Auth, live FX rates, payroll/taxes, Excel import/export, soft-delete, CI deploy. See requirements and the decision log for why.
