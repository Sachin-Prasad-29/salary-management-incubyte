# Phase 2 — Data Model & Reference Data

Tool: Cursor agent (Claude). Prompts are verbatim, lightly cleaned of voice-typing errors. Each is followed by a one-line description of the AI's response.

---

**1.**
> Let's move to Phase 2.

→ TDD'd the decimal transformer and reference data (red → green each), added `Employee`/`SalaryHistory` entities, CLI `DataSource` and migration scripts, generated and hand-reviewed the initial migration (switched to built-in `gen_random_uuid()`), made the test DB auto-migrate, verified zero schema drift, and added test factories.
