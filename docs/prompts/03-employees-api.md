# Phase 3 — Employees API (incl. salary changes & history)

Tool: Cursor agent (Claude). Prompts are verbatim, lightly cleaned of voice-typing errors. Each is followed by a one-line description of the AI's response.

---

**1.**
> For Phase 3 we will not create one API at a time — it will take lots of time. Instead, we will create the unit and e2e test cases for all the employee APIs at once, and all of them will fail. After this I will test and commit. Then we will set up the controllers and services and do the initial green for all of them. After that I will test and commit. Then we will add an extra layer to the tests if needed; we will test and commit (if changes were made). If not needed, we will skip it and fix that in the next step. After that, all the employee APIs will be done. Will test and commit.

→ Found the earlier history rewrite had been undone by a merge (leaked password on GitHub, duplicate commits, build cache re-tracked) and gave reset + force-push steps; folded the salary endpoints (Phase 4) into the batch; wrote DTO and service unit specs plus employees and salary e2e specs — all red (unit: modules missing; e2e: 37/41 failing with 404).
