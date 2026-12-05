# Phase 6 — Meta & seed

Tool: Cursor agent (Claude). Prompts are verbatim, lightly cleaned of voice-typing errors. Each is followed by a one-line description of the AI's response.

---

**1.**
> Let's implement the GET /api/meta/filters endpoint and the seed script for 10,000 employees, with all specs written red first.

→ Chose a hand-rolled seeded PRNG + per-country name lists over adding faker (D-17 updated); wrote unit specs for the PRNG and the pure generator (reference data validity, counts, unique codes/emails/ids, currency, names per country, salary bands × country multiplier, history chain and dates, determinism) and e2e specs for `seedDatabase` (counts, batching, replace, atomic rollback) and `GET /meta/filters` — all red (unit: modules missing; e2e: 3 new meta tests 404, seed suite can't resolve modules; existing 51 still green).

**2.**
> All the tests look good. We can make these test cases green.

→ Implemented the mulberry32 PRNG, job-title bands and country profiles, the generator (salary from USD band × country multiplier in local currency, raises on recent hire anniversaries derived backwards from the current salary), transactional batched `seedDatabase`, `run-seed.ts` + `npm run seed`, and the meta module (`SELECT DISTINCT … ORDER BY`) → 115 unit + 60 e2e green on first run, lint/build clean; seeded 10k employees + 22,083 history rows in 1.5 s and confirmed all endpoints respond in < 30 ms.
