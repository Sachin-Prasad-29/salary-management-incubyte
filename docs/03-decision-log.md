# Decision Log

Lightweight architecture decision records. Each entry: **context → decision → trade-offs**. New decisions are appended; superseded ones are marked, not deleted.

| ID | Decision | Area |
|---|---|---|
| D-01 | NestJS + TypeORM + PostgreSQL backend, React + Vite frontend | Stack |
| D-02 | Single repo with independent `backend/` and `frontend/` packages | Repo |
| D-03 | Store salaries in local currency; org-wide figures in USD via static rates | Domain |
| D-04 | One currency per country; currency derived server-side | Domain |
| D-05 | Money as `numeric(14,2)` | Data |
| D-06 | Salary history table, written in the same transaction | Domain |
| D-07 | Salary change is a dedicated endpoint | API |
| D-08 | Country is not editable after creation | Domain |
| D-09 | All aggregation in SQL; USD conversion via a `VALUES` CTE | Performance |
| D-10 | Server-side pagination, filtering, whitelisted sorting | Performance / API |
| D-11 | Countries and exchange rates in config, not tables | Data |
| D-12 | Departments and job titles as plain strings | Data |
| D-13 | UUID primary keys plus human-readable employee code | Data |
| D-14 | TypeORM migrations, never `synchronize` | Data |
| D-15 | Hard delete with cascading history | Domain |
| D-16 | No authentication | Scope |
| D-17 | Deterministic, generated seed data (no Excel) | Seeding |
| D-18 | Real Postgres test database for integration tests | Testing |
| D-19 | Frontend: Mantine, TanStack Query, MSW | Frontend |
| D-20 | No custom repository abstraction layer | Backend |
| D-21 | Vite dev proxy instead of CORS; deployment deferred | Infra |
| D-22 | Migrations listed explicitly; test DB auto-migrates | Data / Testing |
| D-23 | Built-in `gen_random_uuid()` instead of `uuid-ossp` | Data |
| D-24 | Swagger: CLI plugin for bodies/responses, explicit decorators for query params | API docs |
| D-25 | UI look-and-feel from UXMagic; implement with Mantine theme tokens | Frontend |

---

### D-01 — Stack: NestJS + TypeORM + PostgreSQL, React + Vite
- **Context**: Role requires TypeScript, Node, React and PostgreSQL. Assessment allows any relational DB.
- **Decision**: NestJS (structure, DI, first-class testing), TypeORM (Nest integration, migrations), PostgreSQL (already running locally; `PERCENTILE_CONT` for medians). React + Vite + TypeScript for the SPA.
- **Trade-offs**: Postgres is heavier than SQLite to set up for reviewers, but it matches the role and gives us proper statistical functions. NestJS adds some boilerplate versus Express, in exchange for consistent structure and testability.

### D-02 — Single repo, independent packages
- **Context**: Reviewers need one link; backend and frontend have different toolchains.
- **Decision**: `backend/` and `frontend/` each with their own `package.json`. No npm workspaces / Nx / Turborepo.
- **Trade-offs**: Some duplicated dev tooling (ESLint/Prettier configs) and API types are not shared. Acceptable for a one-day build; shared types would be the first improvement.

### D-03 — Local currency storage, USD for org-wide figures
- **Context**: Employees are paid in many currencies. Averaging INR and USD amounts is meaningless, but HR still needs org-wide totals.
- **Decision**: Store each salary in its local currency. Per-country insights stay in local currency; org-wide and cross-country figures are converted to USD using a static, dated exchange-rate snapshot.
- **Trade-offs**: USD figures drift from reality as rates change; mitigated by showing the "rates as of" date. Live rates rejected: external dependency and non-deterministic tests.

### D-04 — One currency per country, derived server-side
- **Context**: Allowing the client to send `currency` opens up mismatches (an Indian employee paid in JPY by mistake).
- **Decision**: Currency is a function of country, looked up from reference data on the server. The API does not accept `currency`.
- **Trade-offs**: Cannot model expats paid in a foreign currency. Rare, and explicitly out of scope.

### D-05 — Money as `numeric(14,2)`
- **Context**: Floating point cannot represent decimal money exactly.
- **Decision**: Postgres `numeric(14,2)`, converted to JS `number` by a TypeORM transformer at the boundary.
- **Trade-offs**: JS `number` is safe for salary-sized values (far below 2^53); arithmetic on money happens in SQL, not JS. A decimal library would be needed if JS-side money arithmetic grew.

### D-06 — Salary history, written transactionally
- **Context**: Excel has no audit trail; "why did this person's pay change?" is a core HR question (Q5).
- **Decision**: `salary_history` table. Creating an employee writes an "Initial salary" row; every salary change writes a row with previous value, new value, effective date and reason, **in the same transaction** as the employee update.
- **Trade-offs**: Slightly more write logic and an extra table. Current salary is denormalised on `employees` for fast reads and simple insights queries; the invariant "latest history entry = current salary" is enforced by the service and covered by tests.

### D-07 — Dedicated salary change endpoint
- **Context**: If salary were just another field in `PATCH /employees/:id`, it could change without a reason or history entry.
- **Decision**: `PATCH /employees/:id/salary` with required `reason` and `effectiveDate`. The general update rejects `salary`.
- **Trade-offs**: One extra endpoint and UI action. In return, the business event is explicit and the audit trail cannot be bypassed.

### D-08 — Country is not editable after creation
- **Context**: Since currency follows country (D-04) and every supported country has a distinct currency, changing country would silently reinterpret the salary amount in a new currency.
- **Decision**: `country` cannot be changed via `PATCH /employees/:id` (400). Relocation is out of scope.
- **Trade-offs**: A relocated employee would need to be recreated. A proper "relocation" flow (new country + new salary + history entry, atomically) is a natural future feature.

### D-09 — Aggregation in SQL, USD conversion via `VALUES` CTE
- **Context**: Insights over 10,000 rows must be fast and correct. Loading all rows into Node to aggregate wastes memory and time.
- **Decision**: Each insight is a single SQL query using `GROUP BY`, `MIN/MAX/AVG`, and `PERCENTILE_CONT(0.5)` for medians. Exchange rates from config are injected as a parameterised `WITH rates(currency, rate_to_usd) AS (VALUES ...)` CTE and joined per row, so USD medians and totals are exact rather than averages of averages.
- **Trade-offs**: SQL is less portable (Postgres-specific functions) and harder to unit-test; covered by integration tests on a hand-calculable dataset (D-18).

### D-10 — Server-side pagination, filtering, whitelisted sorting
- **Context**: Sending 10,000 rows to the browser is slow and unnecessary.
- **Decision**: `GET /employees` paginates (default 20, max 100), searches with `ILIKE` across name/email/code, filters by country/department/job title, and sorts only by whitelisted fields. Sorting by salary is only enabled in the UI when a country filter is active (amounts in different currencies are not comparable).
- **Trade-offs**: `ILIKE '%term%'` cannot use a b-tree index; fine at 10k rows (milliseconds). `pg_trgm` is the upgrade path.

### D-11 — Countries and exchange rates in config
- **Context**: Supported countries and rates change rarely and are needed by both validation and insights.
- **Decision**: A typed `reference-data.ts` in the backend holds countries (code, name, currency) and rates with an `asOf` date.
- **Trade-offs**: Updating rates requires a deploy. A table would allow runtime edits but adds a migration, seed step and admin UI we don't need today.

### D-12 — Departments and job titles as plain strings
- **Context**: Normalising into lookup tables adds CRUD screens and joins with little benefit for one persona.
- **Decision**: Stored as `varchar` on `employees`. Filter dropdowns use `SELECT DISTINCT`. Forms offer existing values as suggestions.
- **Trade-offs**: Typos can create near-duplicate values ("Engineer" vs "Engineer "). Mitigated by trimming input and suggesting existing values; lookup tables are the next step if it becomes a problem.

### D-13 — UUID primary keys plus employee code
- **Context**: HR identifies people by employee code; URLs and APIs need stable IDs.
- **Decision**: `uuid` primary key (non-guessable, no coupling to insert order) and a unique, human-readable `employee_code` (`EMP-00042`) supplied on create.
- **Trade-offs**: UUIDs are larger than integers; irrelevant at this scale.

### D-14 — Migrations, never `synchronize`
- **Context**: `synchronize: true` can silently drop or alter columns.
- **Decision**: Schema is managed by versioned TypeORM migrations, run explicitly (and automatically by the integration test setup against the test DB).
- **Trade-offs**: Slightly slower iteration; much safer and reviewable schema history.

### D-15 — Hard delete with cascade
- **Context**: Real HR systems archive leavers; that implies a lifecycle model (status, termination date, filtering).
- **Decision**: `DELETE` removes the employee; `salary_history` rows cascade.
- **Trade-offs**: History is lost on delete. Soft delete / employment status is listed as a future improvement.

### D-16 — No authentication
- **Context**: Single persona (HR Manager), one-day timebox, local deployment.
- **Decision**: No auth or roles.
- **Trade-offs**: Not deployable publicly with real data. First thing to add before any real deployment (e.g. OIDC login + role guard on all routes).

### D-17 — Deterministic, generated seed data
- **Context**: Need 10,000 realistic employees; Excel import is out of scope.
- **Decision**: `generate-employees.ts` is a pure function `(seed, count) → employees + history` using a small seeded PRNG (`seed/random.ts`, no faker dependency) with per-country first/last name lists and a fixed reference date. Salaries come from per-job-title USD bands × country multiplier, converted to local currency, so insights show meaningful patterns. The runner truncates and batch-inserts (~1,000 rows per batch) in one transaction.
- **Trade-offs**: Synthetic data. Determinism makes demos and tests reproducible; the generator itself is unit-tested. A hand-rolled PRNG plus curated name lists avoids an extra (ESM-only) dependency and gives country-appropriate names; the cost is a smaller name variety than faker. **Data provenance**: the name lists (`seed/reference/country-profiles.ts`), USD job-title bands (`seed/reference/job-titles.ts`), country pay multipliers and the exchange-rate snapshot were written by the AI from general knowledge and reviewed by me; they are plausible approximations, not sourced market data.

### D-18 — Real Postgres test database for integration tests
- **Context**: Most risk lives in SQL (filters, aggregations, transactions). Mocking the database would test the mocks.
- **Decision**: Unit tests (Jest) for pure logic and service rules; integration tests (Jest + Supertest) run against a separate `salary_management_test` database in the existing Docker Postgres, with tables truncated between tests.
- **Trade-offs**: Integration tests need Postgres running and are slower than unit tests (still seconds). Testcontainers would isolate better but adds setup time we don't have today.

### D-19 — Frontend: Mantine, TanStack Query, MSW
- **Context**: One day to build a usable admin UI with tables, forms, modals and charts.
- **Decision**: Mantine (complete component set + form handling), TanStack Query (server state, caching, invalidation), Recharts (charts), Vitest + React Testing Library + MSW (tests mock at the network layer, not by stubbing hooks).
- **Trade-offs**: Mantine's look is opinionated; acceptable for an internal HR tool.

### D-20 — No custom repository layer
- **Context**: Wrapping TypeORM repositories in our own interfaces adds files without adding behaviour in a codebase this size.
- **Decision**: Services use TypeORM repositories / QueryBuilder directly.
- **Trade-offs**: Services are coupled to TypeORM; acceptable, and service unit tests mock the TypeORM repository.

### D-21 — Vite dev proxy; deployment deferred
- **Context**: Deployment target not yet chosen.
- **Decision**: Locally, Vite proxies `/api` to the backend (no CORS setup). All configuration comes from environment variables so the app can be deployed later without code changes.
- **Trade-offs**: CORS (or same-origin hosting) must be configured when deploying.

### D-22 — Migrations listed explicitly; test DB auto-migrates
- **Context**: TypeORM can glob migration files, but globbed `.ts` files are loaded outside Jest's transformer and break under ts-jest; compiled `.js` paths differ again.
- **Decision**: `src/database/migrations/index.ts` exports an explicit `MIGRATIONS` array used by both the Nest config and the CLI `DataSource`. When `NODE_ENV=test` (set by Jest), `migrationsRun: true` migrates the test DB on app start; dev/prod run `npm run migration:run` explicitly.
- **Trade-offs**: One extra line per new migration. In return, migrations load identically in tests, CLI and build.

### D-23 — Built-in `gen_random_uuid()`
- **Context**: TypeORM generated `uuid_generate_v4()`, which requires the `uuid-ossp` extension.
- **Decision**: Use Postgres's built-in `gen_random_uuid()` (PG 13+) and set `uuidExtension: 'pgcrypto'` so future generated migrations stay consistent.
- **Trade-offs**: Requires Postgres 13+; acceptable (`postgres:latest`).

### D-24 — Swagger: CLI plugin for bodies/responses, explicit decorators for query params
- **Context**: The `@nestjs/swagger` CLI plugin generates schemas from DTO/entity types and JSDoc at build time. In `nest start --watch`, a DTO file recompiled incrementally loses that generated metadata, so query parameters silently vanished from Swagger UI (seen on `GET /insights/by-job-title` and `GET /employees`).
- **Decision**: Query DTOs (`ListEmployeesQueryDto`, `JobTitleInsightsQueryDto`) declare `@ApiProperty`/`@ApiPropertyOptional` explicitly (description, enum, default, required). Request bodies and responses keep using the plugin with JSDoc. After editing a body/response DTO during `start:dev`, restart the dev server to refresh its schema.
- **Trade-offs**: Some duplication between validation and Swagger decorators on query DTOs, in exchange for docs that never disappear for the parameters users type into Swagger UI.

### D-25 — UXMagic design system, mapped to Mantine
- **Context**: Before Phase 8 we needed an agreed look-and-feel. Three UXMagic frames define Insights, Employees, and Employee Detail (ids `6b143739d2f810736683a5c3`, `…a5c7`, `…a5cb`).
- **Decision**: Treat those frames as the visual source of truth. Implement with **Mantine** (not raw Tailwind from the export): tokens live in `frontend/src/theme.ts` (navy primary `#1F3A5F`, teal accent `#0F766E`, page bg `#F6F8FA`, light theme, Inter + JetBrains Mono, 8px radius). Layout is a left sidebar AppShell matching the frames. Decorative mock-only extras (Export report, Manage columns, fabricated QoQ deltas) stay out of scope unless the API supports them.
- **Trade-offs**: Pixel-perfect Tailwind markup would be faster to paste but fights Mantine and our TDD plan. Theme mapping is “visually close,” not a 1:1 HTML port. MSW stays on **v2** for Vitest (MSW 3 + current jsdom/undici failed to boot workers on this toolchain).

### D-26 — Root scripts with `concurrently` for one-command local run
- **Context**: Reviewers need a single way to boot API + UI; packages stay independently runnable.
- **Decision**: Root `package.json` adds `concurrently` and `npm run dev` (Nest `start:dev` + Vite). Companion scripts: `install:all`, `seed`, `migration:run`, `test`, `test:e2e`, `build`, `lint`. Backend and frontend keep their own `package.json`s (not a monorepo workspace).
- **Trade-offs**: One more install at the root; avoids npm workspaces complexity for a two-package assessment repo.

### D-27 — Hosted Postgres (Neon) for the app; tests stay on local Docker
- **Context**: The app is being hosted, so the app database moves to Neon, which requires SSL. Integration tests truncate tables, so they must never reach the hosted database.
- **Decision**: `DATABASE_SSL=true` turns on a verified SSL connection (`rejectUnauthorized: true`) in both the Nest config and the CLI `DataSource`. Only one Neon database (`neondb`) is used; migrations and seed run once via the direct (non-pooled) host. When `NODE_ENV=test`, `.env.test` is loaded before `.env`, so integration tests keep using the local Docker `salary_management_test`.
- **Trade-offs**: One extra env file for developers (`.env.test`, from `.env.test.example`). Keeping separate host/user/password variables instead of a single `DATABASE_URL` avoids touching every caller, at the cost of copying values out of Neon's connection string by hand.

### D-28 — Single Cloud Run service serving API and frontend
- **Context**: Hosting on GCP. Options were one Cloud Run service, two services (API + nginx frontend), or Firebase Hosting for the frontend with `/api` rewritten to Cloud Run.
- **Decision**: One service. When `CLIENT_DIR` is set, NestJS serves the built React app with Express static files and falls back to `index.html` for non-`/api` GET requests (client-side routes survive a refresh); unknown `/api` routes still return JSON 404s. A multi-stage Dockerfile builds both apps; the runtime stage is plain `alpine:3.25` plus only the `node` binary and production dependencies, running as a non-root user (~84 MB compressed). Images are built locally and pushed to Artifact Registry in `asia-southeast1`, next to the Neon database. The DB password comes from Secret Manager.
- **Trade-offs**: Frontend and API always deploy together and static files aren't on a CDN; fine for an internal tool at this scale. Same origin means no CORS and no build-time API URL. Firebase Hosting in front is the upgrade path if static delivery matters.
