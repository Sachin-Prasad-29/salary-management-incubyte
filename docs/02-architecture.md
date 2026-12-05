# Architecture — ACME Salary Management

Companion to [`01-requirements.md`](./01-requirements.md). Decisions referenced here are explained in [`03-decision-log.md`](./03-decision-log.md).

## 1. System overview

```mermaid
flowchart LR
    HR["HR Manager<br/>(browser)"] --> FE["Frontend<br/>React + Vite + Mantine<br/>:5173"]
    FE -- "REST /api (JSON)<br/>Vite dev proxy" --> BE["Backend<br/>NestJS + TypeORM<br/>:3000"]
    BE --> DB[("PostgreSQL<br/>Docker, host :5431<br/>db: salary_management")]
    SEED["Seed script<br/>(npm run seed)"] --> DB
    FX["exchange-rates.ts<br/>(static USD snapshot)"] -.-> BE
```

- A classic three-tier app: SPA → REST API → relational DB.
- In development the Vite dev server proxies `/api/*` to `http://localhost:3000`, so there is no CORS configuration to manage locally.
- Exchange rates are a static, dated config file in the backend (no table, no external API).

## 2. Backend (NestJS)

### Module structure

Unit tests (`*.spec.ts`) live **next to the code they test** (NestJS convention). Integration / HTTP tests that hit the real test database live in `backend/test/` (`*.e2e-spec.ts`).

```
backend/
├── src/
│   ├── main.ts                       # bootstrap, global ValidationPipe, /api prefix, Swagger at /api/docs
│   ├── app.module.ts
│   ├── config/
│   │   ├── database.config.ts        # TypeORM options from env vars
│   │   ├── reference-data.ts         # supported countries (code, name, currency), exchange rates + as-of date
│   │   └── reference-data.spec.ts    # every country has a currency with an exchange rate
│   ├── common/
│   │   ├── dto/pagination.dto.ts     # page/limit query DTO + paginated response type
│   │   └── transformers/
│   │       ├── decimal.transformer.ts       # numeric <-> number for TypeORM
│   │       └── decimal.transformer.spec.ts
│   ├── employees/
│   │   ├── employees.module.ts
│   │   ├── employees.controller.ts
│   │   ├── employees.service.ts
│   │   ├── employees.service.spec.ts # business rules: currency from country, 404/409, salary change writes history
│   │   ├── entities/employee.entity.ts
│   │   ├── entities/salary-history.entity.ts
│   │   └── dto/                      # create, update, change-salary, list-query
│   │       └── *.dto.spec.ts         # validation rules (e.g. salary > 0, reason length, salary not allowed in PATCH)
│   ├── insights/
│   │   ├── insights.module.ts
│   │   ├── insights.controller.ts
│   │   ├── insights.service.ts       # builds SQL aggregations (GROUP BY, PERCENTILE_CONT)
│   │   ├── usd-conversion.ts         # builds the exchange-rate VALUES CTE + rounding helpers (pure)
│   │   ├── usd-conversion.spec.ts
│   │   └── dto/
│   ├── meta/                         # GET /meta/filters
│   ├── health/                       # GET /health
│   ├── database/
│   │   ├── data-source.ts            # TypeORM DataSource for CLI (migrations)
│   │   └── migrations/
│   └── seed/
│       ├── reference/                # job titles + salary bands, departments, country multipliers
│       ├── generate-employees.ts     # PURE function: (seed, count) -> employees + history rows
│       ├── generate-employees.spec.ts # count, uniqueness, currency/country match, salary bands, history consistency
│       ├── random.ts (+ .spec.ts)    # seeded PRNG: next, int, pick, weightedPick, uuid
│       ├── seed-database.ts          # truncate + batch insert in one transaction (e2e-tested)
│       └── run-seed.ts               # thin CLI runner: npm run seed
└── test/                             # integration tests against salary_management_test DB
    ├── jest-e2e.json
    ├── utils/
    │   ├── test-app.ts               # boots Nest app against the test DB, runs migrations
    │   └── factories.ts              # build/insert employees with sensible defaults
    ├── employees.e2e-spec.ts         # CRUD, pagination, search, filters, sort, validation errors
    ├── salary.e2e-spec.ts            # salary change + history (transactional, ordering)
    ├── insights.e2e-spec.ts          # aggregation correctness on a small known dataset
    ├── meta.e2e-spec.ts              # filter options (config countries + DISTINCT departments/titles)
    ├── seed.e2e-spec.ts              # seedDatabase: counts, batching, replace, atomicity
    └── health.e2e-spec.ts
```

Insights correctness is verified mainly in `insights.e2e-spec.ts`: insert a small, hand-calculable dataset (e.g. 5 employees across 2 countries) and assert exact min/max/avg/median and USD totals. Mocking SQL in unit tests would prove nothing about the queries.

### Layering

- **Controller**: HTTP only — routing, DTO validation (`class-validator`), status codes.
- **Service**: business rules (e.g. salary change writes history in the same transaction, currency derived from country, uniqueness checks → 409).
- **Repository**: TypeORM repositories / QueryBuilder. Insights use raw-ish QueryBuilder SQL because they are aggregation queries.
- No separate repository abstraction layer beyond TypeORM's — deliberate, to avoid ceremony in a small codebase.

## 3. Data model

```mermaid
erDiagram
    EMPLOYEES ||--o{ SALARY_HISTORY : "has"
    EMPLOYEES {
        uuid id PK
        varchar employee_code UK
        varchar full_name
        varchar email UK
        varchar job_title
        varchar department
        char2 country "ISO 3166-1 alpha-2"
        char3 currency "ISO 4217, derived from country"
        varchar employment_type "FULL_TIME | PART_TIME | CONTRACT"
        date hire_date
        numeric salary "annual gross, numeric(14,2)"
        timestamptz created_at
        timestamptz updated_at
    }
    SALARY_HISTORY {
        uuid id PK
        uuid employee_id FK "ON DELETE CASCADE"
        numeric previous_salary "nullable for initial entry"
        numeric new_salary
        char3 currency
        date effective_date
        varchar reason
        timestamptz changed_at
    }
```

**Indexes**
- `employees`: unique on `employee_code`, unique on `email`; b-tree on `country`, `department`, `job_title`, and composite `(country, job_title)` for the per-job-title insight.
- `salary_history`: `(employee_id, effective_date DESC)`.
- Search uses `ILIKE '%term%'` on name/email/code. At 10k rows a sequential scan is a few ms; a `pg_trgm` index is the upgrade path if data grows.

**Reference data (backend config, not tables)**
- Countries (8): US/USD, GB/GBP, IN/INR, DE/EUR, CA/CAD, AU/AUD, SG/SGD, JP/JPY.
- Exchange rates: `currency -> rate to USD`, with an `asOf` date surfaced in insights responses.
- Departments and job titles are stored as plain strings on employees; filter dropdowns use `DISTINCT` values from the DB.

**Money**: `numeric(14,2)` in Postgres; a TypeORM transformer converts to/from JS `number` at the boundary (values are well within safe-integer precision for salaries).

## 4. API contract

Base path: `/api`. JSON in/out. Swagger UI at `/api/docs`.

### Conventions

- **Pagination response**: `{ "data": [...], "meta": { "page": 1, "limit": 20, "total": 10000, "totalPages": 500 } }`. `limit` defaults to 20, max 100.
- **Errors**: NestJS default shape `{ "statusCode": 400, "message": ["..."], "error": "Bad Request" }`.
  - `400` validation failure, `404` employee not found, `409` duplicate `employeeCode` or `email`.
- Dates are ISO strings (`YYYY-MM-DD`); money is a JSON number.

### Employees

| Method | Path | Description |
|---|---|---|
| GET | `/employees` | Paginated list |
| GET | `/employees/:id` | Employee details |
| POST | `/employees` | Create employee (+ "Initial salary" history row) |
| PATCH | `/employees/:id` | Update non-salary fields |
| PATCH | `/employees/:id/salary` | Change salary (+ history row, same transaction) |
| DELETE | `/employees/:id` | Delete employee (history cascades) → `204` |
| GET | `/employees/:id/salary-history` | History, newest first |

**`GET /employees` query params**

| Param | Type | Notes |
|---|---|---|
| `page`, `limit` | int | defaults 1 / 20, `limit` ≤ 100 |
| `search` | string | case-insensitive match on full name, email, employee code |
| `country` | ISO alpha-2 | exact |
| `department` | string | exact |
| `jobTitle` | string | exact |
| `sortBy` | `fullName` \| `hireDate` \| `salary` \| `employeeCode` | default `fullName` (whitelisted) |
| `sortOrder` | `asc` \| `desc` | default `asc` |

Note: sorting by `salary` compares local-currency amounts, so it is only meaningful together with a `country` filter. The UI enables salary sorting only when a country is selected.

**Employee resource**
```json
{
  "id": "uuid",
  "employeeCode": "EMP-00042",
  "fullName": "Priya Sharma",
  "email": "priya.sharma.00042@acme.com",
  "jobTitle": "Software Engineer",
  "department": "Engineering",
  "country": "IN",
  "currency": "INR",
  "employmentType": "FULL_TIME",
  "hireDate": "2021-04-12",
  "salary": 1850000,
  "createdAt": "...",
  "updatedAt": "..."
}
```

**`POST /employees` body** — all required. `currency` is **not** accepted; it is derived from `country`.
```json
{
  "employeeCode": "EMP-10001", "fullName": "...", "email": "...",
  "jobTitle": "...", "department": "...", "country": "IN",
  "employmentType": "FULL_TIME", "hireDate": "2024-01-15", "salary": 1500000
}
```

**`PATCH /employees/:id` body** — any subset of the create fields **except `salary` and `country`** (both rejected by validation with `400`). Salary changes go through the dedicated endpoint; country is fixed after creation because changing it would silently reinterpret the salary in a different currency. Cross-country relocation is out of scope (see decision log, D-08).

**`PATCH /employees/:id/salary` body**
```json
{ "newSalary": 2000000, "reason": "Annual appraisal", "effectiveDate": "2025-04-01" }
```
- `newSalary` > 0 and different from the current salary (else `400`).
- `reason` required, 3–200 chars.
- Returns the updated employee.

**Salary history item**
```json
{
  "id": "uuid", "previousSalary": 1850000, "newSalary": 2000000,
  "currency": "INR", "effectiveDate": "2025-04-01",
  "reason": "Annual appraisal", "changedAt": "..."
}
```

### Insights

All statistics are computed in SQL. USD conversion is done in SQL by joining a `VALUES` CTE built from the exchange-rate config (parameterised), so medians in USD are exact per-row conversions, not averages of averages.

| Method | Path | Response |
|---|---|---|
| GET | `/insights/summary` | `{ headcount, countryCount, totalPayrollUsd, averageSalaryUsd, medianSalaryUsd, exchangeRatesAsOf }` |
| GET | `/insights/by-country` | `[{ country, countryName, currency, headcount, minSalary, maxSalary, averageSalary, medianSalary, averageSalaryUsd }]` (local currency unless suffixed `Usd`) |
| GET | `/insights/by-job-title?country=IN` | `{ country, currency, items: [{ jobTitle, headcount, minSalary, maxSalary, averageSalary, medianSalary }] }` — `country` required |
| GET | `/insights/by-department` | `[{ department, headcount, averageSalaryUsd, totalPayrollUsd }]` |

Money values are rounded to 2 decimals in the response.

### Support

| Method | Path | Response |
|---|---|---|
| GET | `/meta/filters` | `{ countries: [{ code, name, currency }], departments: string[], jobTitles: string[], employmentTypes: string[] }` |
| GET | `/health` | `{ status: "ok", database: "up" }`; `503` `{ status: "error", database: "down" }` if the DB is unreachable |

## 5. Frontend (React + Vite)

### Pages & routes

| Route | Page | Answers requirement question |
|---|---|---|
| `/` | redirect → `/insights` | |
| `/insights` | Summary cards, by-country table + bar chart, by-department chart, job-title table with country selector | Q1–Q4 |
| `/employees` | Paginated table, search, filters, sort; "Add employee" button | find/manage |
| `/employees/:id` | Details, edit form, "Change salary" modal, salary history table, delete | Q5 |

### Structure

Component and hook tests (`*.test.tsx` / `*.test.ts`) live next to the code they test. The API is mocked at the network level with MSW, so tests exercise real fetch + TanStack Query behaviour.

```
frontend/
├── src/
│   ├── main.tsx, App.tsx             # providers (Mantine, QueryClient, Router)
│   ├── api/                          # typed fetch client + one module per resource
│   │   └── client.test.ts            # error handling, query-string building
│   ├── features/
│   │   ├── employees/
│   │   │   ├── EmployeesPage.tsx
│   │   │   ├── EmployeesPage.test.tsx        # renders rows, search/filter/paginate trigger correct requests
│   │   │   ├── EmployeeDetailPage.tsx
│   │   │   ├── EmployeeDetailPage.test.tsx   # details + salary history shown
│   │   │   ├── EmployeeForm.tsx
│   │   │   ├── EmployeeForm.test.tsx         # validation messages, submit payload
│   │   │   ├── ChangeSalaryModal.tsx
│   │   │   ├── ChangeSalaryModal.test.tsx    # requires reason, submits, shows server errors
│   │   │   └── hooks/                        # useEmployees, useChangeSalary, ...
│   │   └── insights/
│   │       ├── InsightsPage.tsx
│   │       └── InsightsPage.test.tsx         # summary cards, country table, job-title country selector
│   ├── components/                   # shared layout (AppShell, nav)
│   ├── lib/
│   │   ├── formatMoney.ts            # Intl.NumberFormat per currency
│   │   └── formatMoney.test.ts
│   └── test/
│       ├── setup.ts                  # Vitest + jest-dom + MSW server lifecycle
│       ├── handlers.ts               # default MSW handlers
│       ├── fixtures.ts               # sample employees / insights payloads
│       └── render.tsx                # render with Mantine + QueryClient + Router providers
└── e2e/                              # Playwright, runs against real backend + seeded DB
    ├── playwright.config.ts
    ├── employees.spec.ts             # search → open employee → change salary → history updated
    └── insights.spec.ts              # dashboard loads with seeded numbers
```

- **Server state**: TanStack Query (caching, loading/error states, invalidation after mutations).
- **Forms**: Mantine form with validation mirroring backend rules (backend remains the source of truth).
- **Money display**: always shown with its currency via `Intl.NumberFormat`; USD figures labelled with the rates' as-of date.
- Search input is debounced (~300 ms) to avoid a request per keystroke.

## 6. Seeding

- `npm run seed` (backend) → truncates `salary_history` and `employees`, then inserts 10,000 employees and their history in batches of ~1,000 inside one transaction.
- `generate-employees.ts` is a **pure, deterministic** function (seeded PRNG in `random.ts`, per-country name lists, fixed reference "today" date) → unit-tested.
- Salary = job-title base band (USD) × country multiplier, converted to local currency, with seeded random spread. This produces meaningful insights rather than noise.
- Each employee gets an "Initial salary" history row at hire date plus 0–3 later raises (`Annual appraisal`, `Promotion`, `Market adjustment`); the latest history entry always equals the current salary.
- Employee codes `EMP-00001…EMP-10000`; emails are `first.last@acme.com`, with a numeric suffix on collision, so they stay unique.
- `seed-database.ts` does the inserts (truncate + batches in one transaction, so a failed seed leaves existing data untouched) and is e2e-tested against the test DB; `run-seed.ts` only wires it to the CLI data source.

## 7. Configuration

| Variable | Where | Example |
|---|---|---|
| `DATABASE_HOST` / `DATABASE_PORT` | backend | `localhost` / `5431` |
| `DATABASE_USER` / `DATABASE_PASSWORD` | backend | `postgres` / *(not committed)* |
| `DATABASE_NAME` | backend | `salary_management` (tests: `salary_management_test`) |
| `PORT` | backend | `3000` |
| `VITE_API_BASE_URL` | frontend | `/api` (proxied in dev) |

`.env.example` files are committed; real `.env` files are git-ignored.

## 8. Performance considerations (10k employees)

- **Never ship 10k rows to the browser**: server-side pagination, filtering, sorting.
- **Aggregate in the database**: one SQL query per insight; no N+1, no in-memory aggregation.
- **Indexes** on filter columns and `(country, job_title)`; history indexed by `(employee_id, effective_date)`.
- **Debounced search** and TanStack Query caching on the frontend.
- **Batch inserts** in the seed (seconds, not minutes).
- **Measured** (local Docker Postgres, dev laptop): `npm run seed` writes 10,000 employees + ~22,000 history rows in ~1.5 s; every insights endpoint, `/meta/filters` and a filtered employee search respond in < 30 ms over 10k rows.
- Out of scope but noted: response caching for insights, `pg_trgm` for fuzzy search, materialised views if data grew to millions.
