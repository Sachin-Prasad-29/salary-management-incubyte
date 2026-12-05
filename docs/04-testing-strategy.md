# Testing Strategy

How we build this project test-first, what each test layer is responsible for, and how to run the tests. Related decisions: D-17, D-18, D-19 in [`03-decision-log.md`](./03-decision-log.md).

## 1. Principles

- **Test first.** Every behaviour starts as a failing test. Red → Green → Refactor.
- **Test behaviour, not implementation.** Assert on what an API returns or what the user sees, not on private methods or internal calls.
- **Fast and deterministic.** No real network, no wall-clock time, no random data without a fixed seed, no ordering dependencies between tests.
- **Readable.** Test names read as specifications (`it('rejects a salary change without a reason')`). Arrange / Act / Assert, one behaviour per test.
- **Test where the risk is.** SQL (filters, aggregations, transactions) is tested against a real database; pure logic is tested in isolation; UI is tested through the user's eyes.

## 2. Test layers

```mermaid
flowchart TB
    E2E["Playwright E2E<br/>2-3 critical user journeys<br/>real backend + seeded DB"]
    INT["Backend integration (Jest + Supertest)<br/>HTTP → Nest → real Postgres test DB<br/>endpoints, SQL, transactions"]
    FE["Frontend component tests (Vitest + RTL + MSW)<br/>pages and components through the DOM"]
    UNIT["Backend unit tests (Jest)<br/>pure logic, DTO validation, service rules"]
    E2E --> INT
    E2E --> FE
    INT --> UNIT
```

| Layer | Tool | Scope | Speed | Location |
|---|---|---|---|---|
| Backend unit | Jest | Pure functions (seed generator, USD conversion, decimal transformer), DTO validation, service business rules with mocked TypeORM repositories | ms | `backend/src/**/*.spec.ts` |
| Backend integration | Jest + Supertest | Full HTTP request → controller → service → real Postgres. Pagination, search, filters, sorting, error codes, salary history transactions, insight aggregation correctness | seconds | `backend/test/*.e2e-spec.ts` |
| Frontend component | Vitest + React Testing Library + MSW | Pages and components rendered with real providers; API mocked at the network layer | ms–s | `frontend/src/**/*.test.tsx` |
| End-to-end | Playwright | Critical journeys through the real UI, API and seeded DB | tens of seconds | `frontend/e2e/*.spec.ts` |

### What we deliberately do **not** test
- Framework behaviour (that NestJS routes requests, that TypeORM saves an entity).
- Mantine component internals or styling.
- Trivial getters, module wiring, `main.ts`.
- Insight SQL via mocks — it is covered by integration tests instead.

## 3. Backend

### Unit tests
- Pure modules have no mocks at all: input → output.
- `EmployeesService` tests mock the TypeORM repository / `DataSource` to verify rules: currency derived from country, `404` when missing, `409` on duplicate code/email, salary change produces a history entry with the previous value.
- DTO tests use `class-validator`'s `validate()` directly on plain objects, keeping validation rules documented and fast.

### Integration tests
- Run against **`salary_management_test`** in the existing Docker Postgres (host port 5431).
- `test/utils/test-app.ts` boots the real Nest app with the test DB config and runs migrations once per run.
- Tables are **truncated before each test**; each test inserts exactly the data it needs via `test/utils/factories.ts` (sensible defaults, override what matters).
- Run with `--runInBand` (serial) because tests share one database.
- **Insights correctness**: insert a small, hand-calculable dataset and assert exact numbers. Example:
  - IN: salaries 1,000,000 / 2,000,000 / 3,000,000 INR → min 1,000,000, max 3,000,000, avg 2,000,000, median 2,000,000.
  - US: 100,000 / 200,000 USD → median 150,000 (even count averages the middle two).
  - Org-wide USD total = sum of each salary × its rate, using **test-controlled exchange rates** so the expected values never change when the real snapshot is updated.

## 4. Frontend

- Render through `test/render.tsx`, which wraps components in Mantine, a fresh `QueryClient` (retries off) and a memory router.
- MSW intercepts `fetch`; default handlers live in `test/handlers.ts`, and individual tests override them (`server.use(...)`) for error and edge cases.
- Query the DOM the way a user would: `getByRole`, `getByLabelText`, `findByText`. Interact with `@testing-library/user-event`.
- Assert outcomes (rows shown, error message visible, request sent with the right params), not component state.
- Debounced search uses fake timers or `findBy*` waits, never arbitrary sleeps.

## 5. End-to-end (Playwright)

- Runs against the real backend and a freshly seeded database (deterministic seed, so known employees exist).
- Kept to a few journeys that prove the system works end to end:
  1. Search for an employee → open details → change salary with a reason → new entry appears at the top of salary history.
  2. Insights dashboard loads and shows headcount 10,000 and per-country rows.
  3. Add a new employee → find them via search.
- Uses role/label selectors, not CSS classes.

## 6. Determinism rules

| Source of flakiness | Rule |
|---|---|
| Random data | Faker with a fixed seed; factories use explicit values for anything asserted |
| Current date/time | Inject a reference date (seed generator) or use fake timers (frontend); never assert on `new Date()` |
| Exchange rates | Tests supply their own rates; production snapshot can change without breaking tests |
| Shared DB state | Truncate before each integration test; serial execution |
| Network | MSW in frontend tests; no external services anywhere |
| Ordering | Every list endpoint has a deterministic sort (tie-break on `id`) |

## 7. TDD workflow and commit rhythm

For each behaviour:

1. **Red** — write one failing test that describes the behaviour. Run it, confirm it fails for the right reason. Commit: `test: <behaviour>`.
2. **Green** — write the minimum code to pass. Run the suite. Commit: `feat: <behaviour>` (or `fix:`).
3. **Refactor** — improve names/structure with tests green. Commit: `refactor: <what>` (only when there is something worth refactoring).

Example sequence from the history:
```
test: salary change without a reason is rejected
feat: validate salary change request
test: salary change records previous and new salary in history
feat: write salary history in the same transaction as the update
refactor: extract history entry creation into a private method
```

Small slices are preferred: one endpoint behaviour or one UI behaviour at a time. Scaffolding and config changes use `chore:`.

**Batch mode (used from Phase 3 onwards, to fit the one-day timebox):** for a whole feature, write every unit and e2e spec first and commit them red (`test: ...`), then implement until all pass and commit green (`feat: ...`), then a refine pass (`refactor:` / extra `test:`) if needed. Tests still precede code; the slice is a feature instead of a single behaviour.

## 8. Initial test backlog

A living list of behaviours to drive the implementation. Ticked off in [`05-implementation-plan.md`](./05-implementation-plan.md).

**Seed generator**
- generates the requested number of employees
- employee codes and emails are unique
- currency always matches the country
- salary falls within the job title's band adjusted for country
- every employee has an "Initial salary" history entry at hire date
- latest history entry equals current salary
- same seed → identical output

**Employees API**
- lists employees paginated with total count; `limit` capped at 100
- searches by name, email or employee code (case-insensitive)
- filters by country, department, job title (combinable)
- sorts by whitelisted fields; rejects unknown `sortBy`
- returns `404` for unknown id
- creates an employee with currency derived from country and an initial history entry
- rejects invalid input (`400`) and duplicate code/email (`409`)
- updates non-salary fields; rejects `salary` and `country` in the general update
- deletes an employee and its history (`204`)

**Salary changes**
- changes salary, records previous/new/reason/effective date
- rejects missing reason, non-positive salary, unchanged salary
- history is returned newest first
- employee update and history insert are atomic

**Insights**
- summary: headcount, country count, total/average/median USD, rates as-of date
- by-country: local-currency min/max/avg/median and USD average per country
- by-job-title: stats per title for the requested country; `country` is required
- by-department: headcount, average and total USD per department
- empty database returns zeros/empty lists, not errors

**Frontend**
- employees page shows rows, paginates, searches (debounced), filters
- salary sort only enabled when a country is selected
- employee form validates required fields and submits the correct payload
- change-salary modal requires a reason and shows server errors
- employee detail page shows salary history newest first
- insights page renders summary cards, country table and job-title stats for a selected country
- `formatMoney` formats amounts in the correct currency

## 9. Running the tests

From the **repo root** (preferred for reviewers):

| Command | Runs |
|---|---|
| `npm test` | Backend unit + frontend Vitest |
| `npm run test:backend:e2e` | Nest/Supertest integration (needs `salary_management_test`) |
| `npm run test:e2e` | Playwright (re-seeds; starts Nest + Vite if needed) |

Package-local (same behaviour):

| Command | Where | Runs |
|---|---|---|
| `npm test` | `backend/` | Unit tests |
| `npm run test:e2e` | `backend/` | Integration tests (needs Postgres + `salary_management_test`) |
| `npm run test:cov` | `backend/` | Unit tests with coverage |
| `npm test` | `frontend/` | Component tests (Vitest) |
| `npm run test:e2e` | `frontend/` | Playwright |

**Coverage**: reported, not chased. Aim for high coverage of services, DTOs, the seed generator and the insights queries; no target on wiring code.
