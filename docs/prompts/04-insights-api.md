# Phase 5 — Insights API

Tool: Cursor agent (Claude). Prompts are verbatim, lightly cleaned of voice-typing errors. Each is followed by a one-line description of the AI's response.

---

**1.**
> Swagger looks good, and I was able to add a user and fetch the data, so we can move to Phase 5. We will do the same process: write all the tests at once, then make them all pass, then check for improvements, as we did for employees.

→ Added a test seam (`EXCHANGE_RATES_TOKEN` + `createTestApp` override hook) so tests control exchange rates; wrote unit specs for the USD-conversion helpers (parameterised `VALUES` clause, injection-safe, numeric parsing) and the by-job-title query DTO, plus an insights e2e spec over a 6-employee, 3-country dataset with every expected number hand-calculated — all red (unit: modules missing; e2e: 10/10 new tests 404).
