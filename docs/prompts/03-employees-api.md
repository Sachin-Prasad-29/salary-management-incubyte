# Phase 3 — Employees API (incl. salary changes & history)

Tool: Cursor agent (Claude). Prompts are verbatim, lightly cleaned of voice-typing errors. Each is followed by a one-line description of the AI's response.

---

**1.**
> For Phase 3 we will not create one API at a time — it will take lots of time. Instead, we will create the unit and e2e test cases for all the employee APIs at once, and all of them will fail. After this I will test and commit. Then we will set up the controllers and services and do the initial green for all of them. After that I will test and commit. Then we will add an extra layer to the tests if needed; we will test and commit (if changes were made). If not needed, we will skip it and fix that in the next step. After that, all the employee APIs will be done. Will test and commit.

→ Found the earlier history rewrite had been undone by a merge (leaked password on GitHub, duplicate commits, build cache re-tracked) and gave reset + force-push steps; folded the salary endpoints (Phase 4) into the batch; wrote DTO and service unit specs plus employees and salary e2e specs — all red (unit: modules missing; e2e: 37/41 failing with 404).

**2.**
> Step one and step two are done. I changed the password. Now we will move to the next step: making it green and passing all the test cases.

→ Verified the history fix, implemented DTOs (trim, strict ISO dates, whitelisted sort, supported countries), service (transactions, unique-violation → 409 with the offending field, ILIKE search with escaped wildcards, deterministic sort with id tie-break, pessimistic lock on salary change) and controller; fixed a missing `reflect-metadata` setup in Jest → 74 unit + 41 e2e green, build OK, 7 lint warnings left for the refine step.

**3.**
> I checked Swagger: when getting all employees, the pagination fields can't be passed, so fix this. Also provide good documentation in Swagger — properly describe the fields. You can fix the lint warnings as well. If these test cases are good enough for the assignment, we can skip the extra ones.

→ Enabled the `@nestjs/swagger` CLI plugin with comment introspection (query params now appear with defaults/enums), documented DTO and entity fields with descriptions and examples, added a `PaginatedEmployeesDto` response schema, operation summaries and 400/404/409 responses, hid relation fields; removed DTO/class spreads to clear all lint warnings; verified the generated OpenAPI document. Extra tests skipped.

**4.**
> Looks good, but I want you to add example payloads to the Swagger documents.

→ Added named, ready-to-send request examples (two each) for create employee, update employee and change salary in `employees.swagger-examples.ts`; caught that overriding `@ApiBody` dropped the DTO schemas from the document (dangling `$ref`s) and fixed it with `@ApiExtraModels`.
