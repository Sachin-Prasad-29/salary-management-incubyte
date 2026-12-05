# AGENTS.md

Entry point for any AI agent (or human) picking up this project. Read this file first, then the docs listed in [Documentation index](#documentation-index).

## Project in one paragraph

Salary management web app for ACME org's HR Manager. ACME has ~10,000 employees across multiple countries whose salary data currently lives in Excel. The app lets the HR Manager manage employee and salary data (CRUD with search, filters, pagination), keeps an audit trail of every salary change, and answers "how does the org pay people?" through insights (per-country, per-job-title, per-department salary statistics, with org-wide numbers converted to USD).

This is an **interview assessment for Incubyte**, built in **one day**. Incubyte evaluates engineering judgment, TDD discipline, clean code, product thinking, intentional AI usage, and an incremental commit history. It is deliberately **not** a production-grade system; scope is kept small and every omission is documented.

## Tech stack

| Layer | Choice |
|---|---|
| Backend | NestJS (TypeScript), TypeORM, PostgreSQL |
| Frontend | React + Vite (TypeScript), Mantine UI, TanStack Query, React Router, Recharts |
| Backend tests | Jest (unit), Jest + Supertest against a real Postgres test DB (integration/e2e) |
| Frontend tests | Vitest + React Testing Library + MSW |
| E2E tests | Playwright (a few critical flows) |
| Deployment | Local only for now; config via environment variables so hosting can be added later |

## Repository layout (planned)

```
/
├── AGENTS.md            # this file
├── README.md            # how to run, for reviewers
├── docs/                # requirements, architecture, decisions, plan, AI usage
├── backend/             # NestJS API; unit tests *.spec.ts next to code, integration tests in backend/test/
└── frontend/            # React + Vite app; tests *.test.tsx next to code, Playwright in frontend/e2e/
```

## Local environment

- **Node 26** (pinned in `.nvmrc`; run `nvm use`). Jest needs Node ≥ 24.9 to load the ESM-only NestJS 12 packages — on Node 22 tests fail with "Must use import to load ES Module".
- PostgreSQL runs in an existing Docker container `postgres-con` (image `postgres:latest`).
  - Host port **5431** (not 5432) → container 5432.
  - User `postgres`, default DB `mydb`. Password is not committed; put it in `backend/.env`.
  - App DB: `salary_management`. Test DB: `salary_management_test` (separate DB, same container).
- Never commit `.env` files; commit `.env.example` instead.

## Core domain decisions (summary — details in `docs/03-decision-log.md`)

1. **Multi-currency**: each employee's salary is stored in their **local currency** with an ISO currency code. Per-country insights are shown in local currency; org-wide insights are converted to **USD** using a **static exchange-rate config file** (snapshot rates, documented trade-off).
2. **Money** is stored as Postgres `numeric`, never floating point.
3. **Salary history**: every salary change writes a `salary_history` row (previous, new, currency, effective date, reason) in the same transaction. Creating an employee writes an "Initial salary" entry.
4. **Salary change is its own endpoint** (`PATCH /api/employees/:id/salary`), separate from general employee updates, because a pay change is an auditable business event.
5. **Aggregations run in SQL** (`GROUP BY`, `PERCENTILE_CONT` for median), not in application memory.
6. **Country is not editable** after creation (would silently change the salary's currency).
7. **No authentication** — deliberately out of scope for a single-persona, one-day assessment.
8. **TypeORM migrations**, never `synchronize: true`.
9. **Seed script** generates 10,000 employees deterministically (fixed faker seed), inserted in batches.

## API overview (all under `/api`; full contract in `docs/02-architecture.md`)

- Employees: `GET /employees` (paginated, search, filters, sort), `GET /employees/:id`, `POST /employees`, `PATCH /employees/:id`, `PATCH /employees/:id/salary`, `DELETE /employees/:id`, `GET /employees/:id/salary-history`
- Insights: `GET /insights/summary`, `GET /insights/by-country`, `GET /insights/by-job-title?country=XX`, `GET /insights/by-department`
- Support: `GET /meta/filters`, `GET /health`

## Working agreements (must follow)

### TDD
- Write a **failing test first**, then the minimum code to pass, then refactor. Red → Green → Refactor.
- Applies to backend and frontend.
- Tests must be fast, deterministic, and readable (describe behavior, not implementation).
- Unit tests for domain logic and services; integration tests against the real test DB for queries (especially insights) and HTTP endpoints.

### Commits
- Small, incremental commits that show the evolution of the solution.
- Conventional commits: `docs:`, `chore:`, `test:`, `feat:`, `fix:`, `refactor:`.
- Where practical, commit the failing test (`test: ...`) separately from the implementation (`feat: ...`) so the TDD rhythm is visible in history.
- Do not commit secrets or `.env` files.
- **The user makes all commits themselves.** Agents must not run `git commit`. Instead, at every logical checkpoint (e.g. after a failing test is written, after it passes, after a doc is finished), **remind the user to commit** and suggest the exact `git add` / `git commit -m "..."` commands.

### Code style
- TypeScript strict mode, Prettier. Backend lints with `oxlint` (NestJS 12 default); NestJS 12 is ESM-only — see `backend/AGENTS.md` for framework-specific notes.
- Clean, self-explanatory code; comments only for constraints the code cannot express.
- Validate all input at the API boundary (`class-validator` DTOs).

### Documentation
- Update `docs/05-implementation-plan.md` checkboxes as work completes.
- Record any new significant decision in `docs/03-decision-log.md`.
- **Log every user prompt** verbatim (lightly cleaned of voice-typing errors) in `docs/prompts/<NN>-<phase-name>.md` — one file per phase (e.g. `01-backend-scaffolding.md`), each prompt followed by a one-line `→` description of the AI's response. Append as you go, not at the end.
- Add notable prompts, human corrections and a per-phase build-log row to `docs/06-ai-usage.md`.

## Documentation index

| File | Purpose | Status |
|---|---|---|
| `docs/01-requirements.md` | One-page requirements: goal, persona, scope, out-of-scope with reasoning | Draft done |
| `docs/02-architecture.md` | System diagram, modules, data model, API contract | Draft done |
| `docs/03-decision-log.md` | Decisions with context and trade-offs | Draft done |
| `docs/04-testing-strategy.md` | Test layers, tools, TDD workflow, test backlog | Draft done |
| `docs/05-implementation-plan.md` | Phased checklist — **source of truth for progress** | Done (tick items as you go) |
| `docs/prompts/` | Verbatim prompts per phase with one-line response descriptions | Phases 0–11 done |
| `docs/06-ai-usage.md` | How AI tools were used, key prompts, build log (append per phase) | Finalised (Phase 11) |

## Current status

Phases 0–11 complete. Day-to-day: `npm run install:all` → configure `backend/.env` → `npm run migration:run` → `npm run seed` → **`npm run dev`** (API + web). Progress history remains in [`docs/05-implementation-plan.md`](docs/05-implementation-plan.md) and `git log --oneline`.
