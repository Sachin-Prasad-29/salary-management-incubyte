# AI Usage

How AI tools were used to build this project, where human judgment steered or corrected them, and how correctness was kept non-negotiable. Updated throughout the build — newest log entries at the bottom.

## Tools

| Tool | Used for |
|---|---|
| Cursor (agent mode, Claude model) | Discussion of requirements and design, drafting documentation, scaffolding, writing tests and implementation in TDD slices |
| `AGENTS.md` | Persistent project context so any new AI chat starts with the same scope, decisions and working agreements |

## Workflow

1. **Discuss before building.** I shared the assessment and job description and explicitly told the AI *not* to write code until we had agreed on scope and a plan.
2. **Decide explicitly.** Open questions (currency handling, auth, salary history, component library, deployment, E2E) were presented as multiple-choice decisions with a recommendation; I made the call on each.
3. **Document, then build.** Requirements → architecture → decision log → testing strategy → implementation plan, one document at a time, each reviewed by me and committed by me.
4. **TDD in small slices.** For every behaviour the AI writes a failing test first, then the minimal implementation, then refactors. I review and commit at each checkpoint.
5. **Context management.** Long chats lose context, so the docs are written to let a fresh chat resume: `AGENTS.md` (auto-loaded) → `05-implementation-plan.md` (first unticked item) → `git log`.

## Guardrails

- **Human owns commits.** The AI never runs `git commit`; it reminds me at checkpoints and proposes messages. Every commit is a deliberate review point.
- **Tests are the arbiter.** AI-written code is accepted only when tests pass, and tests are written before the code they verify. Insight queries are checked against hand-calculated expected values, not against whatever the AI's SQL returns.
- **Scope is written down.** The requirements doc lists what is out of scope, which keeps AI suggestions from drifting into unrequested features.
- **Decisions are recorded with trade-offs** (`03-decision-log.md`), so AI-suggested choices are justified, not just adopted.
- **No secrets in prompts or commits.** DB password stays in local `.env`.

## Key prompts (paraphrased)

The complete, verbatim prompt log — one file per phase, each prompt with a one-line description of the response — lives in [`docs/prompts/`](./prompts/). The table below is a curated highlight.

| # | Prompt / instruction | Outcome |
|---|---|---|
| 1 | "Here is the assessment and JD. Backend in NestJS with TypeORM + Postgres (already running in Docker), frontend React + Vite. The company is TDD-focused — write tests first on both sides. Don't build anything yet; let's discuss and plan." | AI summarised what is being evaluated, surfaced the multi-currency problem, proposed architecture, test layers and out-of-scope items, and asked six decision questions |
| 2 | Decisions: local currency + USD snapshot, no auth, include salary history, Mantine, local deployment for now, add Playwright | Captured in `AGENTS.md` and decision log |
| 3 | "I only have one day — not production level. Create docs so a new chat can understand the project. First give me the rough APIs." | Lean API list (13 endpoints); exchange rates moved from a table to a config file to save time; `AGENTS.md` proposed as the auto-loaded entry point |
| 4 | "I will commit myself, but remind me when to commit." | Added as a working agreement in `AGENTS.md` |
| 5 | "How will we seed 10,000 employees — do we need a dummy Excel?" | Chose a pure, deterministic generator (unit-testable) over an Excel import, with realistic salary bands per title × country |
| 6 | "I can't see any test files in the backend structure." | Architecture doc updated with test file locations and purpose for backend and frontend |

## Where human judgment changed the AI's output

- **Test files missing from the architecture.** The first draft of the module structure omitted tests entirely — a notable gap for a TDD project. I caught it; the structure now shows unit specs next to code, integration tests in `backend/test/`, and Playwright in `frontend/e2e/`.
- **Scope cut to one day.** The AI's initial plan was broader; I constrained it, which led to static exchange rates in config instead of a table, and an explicit cut list in the implementation plan.
- **Commit ownership.** I kept commits manual to review every step, instead of letting the agent commit.

## Where the AI pushed back or flagged issues

- Flagged that averaging salaries across currencies is meaningless, leading to the local-currency + USD design (D-03).
- Proposed a dedicated salary-change endpoint so the audit trail cannot be bypassed (D-07).
- Noticed that "allow country change if currency is unchanged" is effectively "never" with one currency per country, and simplified it to "country is not editable" (D-08).
- Recommended integration tests against a real database for insights rather than mocked SQL (D-18).

## Build log

Append one entry per phase: what the AI did, what I reviewed or corrected, anything notable.

| Phase | AI contribution | Human review / corrections |
|---|---|---|
| 0. Documentation | Drafted all docs from the discussion | Reviewed each doc, requested test layout, set one-day scope, committed each doc separately |
| 1. Backend scaffolding | Wired config/TypeORM/validation/Swagger, `createTestApp`, health endpoint test-first. Caught that a real DB password had been committed in `.env.example` (unpushed) and that Jest needs Node ≥ 24.9 for ESM-only NestJS 12 | Scaffolded Nest and installed deps by hand; fixed DB password; rewrote history, force-pushed and rotated the DB password after the secret reached GitHub |
| 2. Data model | Decimal transformer and reference data test-first; entities, migration, factories. Reviewed the generated migration instead of trusting it (replaced `uuid_generate_v4()` with built-in `gen_random_uuid()`), ran a drift check | Reviewed and committed each red/green step |
| 3–4. Employees & salary API | Wrote all DTO/service unit specs and e2e specs red in one batch, then implemented to green; Swagger docs and lint clean-up in a refine pass. Detected that a merge had re-introduced the leaked secret and duplicate commits | Chose batch TDD per feature to fit the timebox; spotted in Swagger UI that list query params were missing; decided extra tests weren't needed |
| 5. Insights API | Added a rates injection seam so e2e tests use round-number exchange rates; hand-calculated a 6-employee dataset; SQL aggregations with `PERCENTILE_CONT` green on first run. Diagnosed Swagger params vanishing as watch-mode plugin metadata loss (D-24) | Spotted the missing `country` param on by-job-title in Swagger UI |
| 6. Meta & seed | Replaced faker with a seeded PRNG + per-country name lists (no new dependency); specs for generator invariants (bands, history chain, determinism) and an atomic, batched `seedDatabase` e2e-tested against the real DB. 10k seed in ~1.5 s | Reviewed the red specs before green; sanity-checked seeded insights |
| 7. Frontend scaffolding | Vite/Mantine/Vitest/MSW scaffold, UXMagic theme → Mantine tokens (D-25), `formatMoney` + API client TDD | Chose ESLint (not oxlint); brought UXMagic frames; commits by hand |
| 8. Employees UI (Batch 1) | Red specs then green: list/pagination/filters/salary-sort gate/add form; Select test helpers for Mantine 9 | Reviewed red before green; commits by hand |
| 8. Employees UI (Batch 2) | Detail/history/edit/change-salary/delete red then green; fixed query invalidation so detail cache isn’t clobbered | Reviewed and committed |
| 9. Insights UI | Red batch then green: summary cards, by-country table/chart, job-title by country, department chart; jsdom ResizeObserver/box metrics for Recharts | Reviewed red before green; commits by hand |
| 10. Playwright (install) | `@playwright/test` in frontend, Chromium, `webServer` for Nest + Vite; journeys deferred | Confirmed install-first, journeys next |
| 10. Playwright (journeys) | Three journeys + `globalSetup` re-seed; role/label selectors; salary bump from live API for idempotency | Ran `npm run test:e2e` (3 passed) |
| 11. Wrap-up | Root README + screenshots, `concurrently` one-command `npm run dev`, D-26, AI usage closing notes | Asked for single command to run API + web; skipped optional CI/video |

## Closing notes (Phase 11)

**What worked well with AI**
- Batch TDD (all red → green → refine) fit the one-day timebox without abandoning “tests first.”
- Docs-first (`AGENTS.md` + plan + decision log) made chat restarts cheap.
- Keeping commits human-owned forced a review checkpoint at every slice.

**Where judgment mattered most**
- Cutting scope (no auth, static FX, no Excel import) and writing the cut list down.
- Insisting on real-Postgres integration tests for insights instead of mocked SQL.
- UXMagic → Mantine tokens instead of pasting generated Tailwind.

**What I would do next (outside the assessment)**
- Auth before any shared deploy; soft-delete / employment status; live or admin-editable rates; GitHub Actions with a Postgres service; CI Playwright against a seeded job.
