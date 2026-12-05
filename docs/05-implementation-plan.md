# Implementation Plan

**Source of truth for progress.** Tick boxes as work completes. Each feature slice follows Red → Green → Refactor from [`04-testing-strategy.md`](./04-testing-strategy.md); the user commits at each checkpoint (agents remind, never commit).

## How to resume in a new chat

1. Read `AGENTS.md`, then this file.
2. Find the first unticked item; read the linked section of `02-architecture.md` for the contract.
3. Run `git log --oneline` to confirm where the last commit landed.
4. Continue with the next failing test.

## Timebox (one day, ~11 hours)

| Phase | Estimate | Cumulative |
|---|---|---|
| 0. Documentation | 1.0h | 1.0h |
| 1. Backend scaffolding | 0.75h | 1.75h |
| 2. Data model & reference data | 0.75h | 2.5h |
| 3. Employees API | 1.5h | 4.0h |
| 4. Salary changes & history | 0.75h | 4.75h |
| 5. Insights API | 1.25h | 6.0h |
| 6. Meta & seed | 1.0h | 7.0h |
| 7. Frontend scaffolding | 0.5h | 7.5h |
| 8. Frontend: employees | 1.5h | 9.0h |
| 9. Frontend: insights | 1.0h | 10.0h |
| 10. Playwright E2E | 0.5h | 10.5h |
| 11. Wrap-up (README, AI doc, demo) | 0.5h | 11.0h |

**If behind schedule, cut in this order**: by-department chart → Playwright journey 3 → employee delete in UI → sorting UI → by-job-title chart (keep table).

---

## Phase 0 — Documentation
- [x] `AGENTS.md`
- [x] `docs/01-requirements.md`
- [x] `docs/02-architecture.md`
- [x] `docs/03-decision-log.md`
- [x] `docs/04-testing-strategy.md`
- [x] `docs/05-implementation-plan.md`
- [x] `docs/06-ai-usage.md` (update the build log at the end of every phase)

## Phase 1 — Backend scaffolding
- [x] Root `.gitignore` (node_modules, dist, coverage, `.env`, Playwright reports)
- [x] `nest new backend` (NestJS 12: strict TypeScript, oxlint + Prettier)
- [x] Install `@nestjs/config`, `@nestjs/typeorm`, `typeorm`, `pg`, `class-validator`, `class-transformer`, `@nestjs/swagger`
- [x] `.env.example` + local `.env` (port 5431, `salary_management`, `salary_management_test`)
- [x] Create both databases in the Docker Postgres
- [x] Global `/api` prefix, `ValidationPipe` (`whitelist`, `forbidNonWhitelisted`, `transform`), Swagger at `/api/docs`
- [x] `test/utils/test-app.ts` (boots app against test DB) + `--runInBand` for e2e
- [x] Pin Node 26 (`.nvmrc`, `engines`)
- [x] **TDD**: `GET /api/health` returns `{ status: "ok", database: "up" }`
- [x] **TDD**: database unreachable → `503` (unit test with mocked `DataSource`)
- Commit checkpoints: `chore: scaffold NestJS backend` → `chore: configure TypeORM, env and validation` → `test: health endpoint` → `feat: health endpoint with database check`

## Phase 2 — Data model & reference data
- [x] **TDD**: decimal transformer (string ↔ number, null-safe)
- [x] **TDD**: reference data — every country has a currency, every currency has a USD rate, lookup by country code
- [x] `Employee` and `SalaryHistory` entities (columns, indexes, cascade)
- [x] `data-source.ts` + scripts `migration:generate`, `migration:run`, `migration:revert`
- [x] Initial migration generated and run on both DBs (test DB migrates automatically via `migrationsRun` when `NODE_ENV=test`)
- [x] `test/utils/factories.ts` (`buildEmployee`, `insertEmployee`, `resetDatabase`)
- Commit checkpoints: `test/feat: decimal transformer` → `test/feat: reference data` → `feat: employee and salary history entities with initial migration`

## Phase 3 — Employees API
Done as one batch (all specs red → all green → refine), together with Phase 4. `limit` > 100 is rejected with 400 rather than clamped.
- [x] `POST /employees` creates employee, derives currency, writes "Initial salary" history
- [x] `POST` validation errors → 400 (DTO spec + e2e)
- [x] `POST` duplicate code/email → 409
- [x] `GET /employees/:id` returns employee; unknown id → 404; invalid uuid → 400
- [x] `GET /employees` paginated with `meta`; `limit` capped at 100; deterministic default sort
- [x] `GET /employees` search (name/email/code, case-insensitive)
- [x] `GET /employees` filters (country, department, jobTitle; combinable)
- [x] `GET /employees` sorting (whitelist; unknown `sortBy` → 400)
- [x] `PATCH /employees/:id` updates non-salary fields; rejects `salary` / `country` → 400
- [x] `DELETE /employees/:id` → 204, history cascades; unknown → 404

## Phase 4 — Salary changes & history
- [x] `PATCH /employees/:id/salary` updates salary and writes history (previous, new, currency, reason, effectiveDate)
- [x] Validation: reason required (3–200), `newSalary` > 0, unchanged salary → 400
- [x] Update + history insert in one transaction (service unit test asserts both use the same transaction manager)
- [x] `GET /employees/:id/salary-history` newest first; unknown employee → 404

- [x] Refine: Swagger CLI plugin (DTO/query/response schemas, descriptions, examples, error responses), lint warnings fixed; extra test cases judged unnecessary

## Phase 5 — Insights API
Done as one batch (red → green → refine). Integration tests use a 6-employee, 3-country hand-calculable dataset and test-controlled exchange rates (injected via `EXCHANGE_RATES_TOKEN`). Responses are ordered by country code / job title / department name.
- [x] **TDD**: `usd-conversion.ts` builds parameterised rates CTE + rounding helper
- [x] `GET /insights/summary`
- [x] `GET /insights/by-country`
- [x] `GET /insights/by-job-title?country=` (`country` required → 400 if missing/unsupported)
- [x] `GET /insights/by-department`
- [x] Empty DB returns zeros / empty arrays
- [x] Refine: explicit Swagger metadata for query params (D-24)

## Phase 6 — Meta & seed
Same batch flow (red → green → refine). Specs: `seed/random.spec.ts`, `seed/generate-employees.spec.ts` (unit), `test/meta.e2e-spec.ts`, `test/seed.e2e-spec.ts` (e2e).
- [x] **Red**: all Phase 6 specs written and failing
- [x] `GET /meta/filters` (countries from config; departments, job titles via `DISTINCT`)
- [x] Seed reference data: job titles with USD bands, departments, country multipliers, per-country name lists
- [x] **TDD**: `random.ts` (seeded PRNG) and `generate-employees.ts` (count, uniqueness, currency, bands, history consistency, determinism)
- [x] `seed-database.ts` (truncate + batch insert in one transaction, e2e-tested) and thin `run-seed.ts`; `npm run seed`
- [x] Run seed, sanity-check counts and insight numbers via Swagger; note timing in `02-architecture.md` §8
- [x] Refine: backend cross-check before frontend — health 503, API contract synced (`countryName`), seed data provenance noted in D-17

## Phase 7 — Frontend scaffolding
- [x] `npm create vite@latest frontend -- --template react-ts`, ESLint + Prettier
- [x] Install Mantine (core, hooks, form, notifications, dates), TanStack Query, React Router, Recharts
- [x] Vitest + jsdom + React Testing Library + user-event + jest-dom + MSW; `test/setup.ts`, `test/render.tsx`, `test/handlers.ts`, `test/fixtures.ts`
- [x] Vite proxy `/api` → `http://localhost:3000`
- [x] App shell with navigation (Insights, Employees) and routes
- [x] **TDD**: `formatMoney` (currency symbol/grouping per currency, JPY no decimals)
- [x] **TDD**: API client (query-string building, throws typed error with server message)

## Phase 8 — Frontend: employees
- [x] **TDD**: Employees page lists rows from API with pagination
- [x] **TDD**: debounced search and filters send correct query params
- [x] **TDD**: salary sort enabled only when a country is selected
- [x] **TDD**: Add employee form — validation, submit payload, success notification, list refresh
- [x] **TDD**: Employee detail page — details + salary history newest first
- [x] **TDD**: Edit employee (non-salary fields; country read-only)
- [x] **TDD**: Change salary modal — reason required, submits, shows server error, history refreshes
- [x] Delete employee with confirmation

## Phase 9 — Frontend: insights
- [x] **TDD**: Summary cards (headcount, countries, total/avg/median USD, rates as-of)
- [x] **TDD**: By-country table (local currency) + USD average bar chart
- [x] **TDD**: By-job-title table for selected country
- [x] By-department chart

## Phase 10 — Playwright E2E
- [x] Install Playwright, config with `webServer` for backend + frontend
- [x] Journey 1: search → open employee → change salary → history updated
- [x] Journey 2: insights dashboard shows 10,000 headcount and country rows
- [x] Journey 3: add employee → find via search

## Phase 11 — Wrap-up
- [x] Root `README.md`: overview, prerequisites, setup, run, seed, test commands, links to docs, screenshots
- [x] Root `npm run dev` (and related scripts) to start API + web together (D-26)
- [x] Finalise `docs/06-ai-usage.md`
- [x] Update decision log with anything that changed during build (D-26)
- [x] Optional: GitHub Actions workflow — **skipped** (local assessment; env + Docker already documented)
- [x] Record demo video — **skipped** (README screenshots + Playwright journeys stand in)
- [x] Final review of commit history; share repo link — **reviewer: use `git log --oneline`**
