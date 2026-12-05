# Phase 8 — Frontend: employees UI

Tool: Cursor agent (Claude). Prompts are verbatim, lightly cleaned of voice-typing errors. Each is followed by a one-line description of the AI's response.

---

**1.**
> Lets start with Phase 8 — before proceeding tell me the steps you will follow.

→ Outlined Batch 1 (list/add) then Batch 2 (detail/edit/salary/delete) with red → green → refine commits; waited for go-ahead.

**2.**
> lets go with Batch 1 red

→ Wrote failing EmployeesPage + EmployeeForm specs (list/pagination, debounced filters, salary-sort gate, add flow + form validation/payload), extended fixtures/handlers/Notifications + matchMedia in test setup, stub EmployeeForm; confirmed red (10 failed Batch 1, 10 existing passed).

**3.**
> Batch reds look good, we can start batch one green.

→ Implemented employees API client/hooks, EmployeeForm (create validation), EmployeesPage (list/filters/salary-sort gate/add modal) matching UXMagic styling; fixed MSW/Select/debounce test harness; 20/20 tests green and build clean.

**4.**
> I testing the Batch 1 Looks good we can proceed with Batch 2 red

→ Wrote failing EmployeeDetailPage + ChangeSalaryModal specs (details/history, edit with locked country, change-salary + server error, delete) and edit-mode EmployeeForm cases; extended fixtures/handlers; confirmed red.

**5.**
> Batch 2 green

→ Implemented detail page, ChangeSalaryModal, edit/update/delete/salary API hooks; 32/32 tests green and build clean.
