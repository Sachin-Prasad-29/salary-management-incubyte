# Requirements — ACME Salary Management

## Goal

Replace the Excel-based process ACME's HR team uses to manage salary data for ~10,000 employees across multiple countries with a web application that lets the HR Manager **manage salary data reliably** and **answer questions about how the org pays people**.

## User persona

**HR Manager at ACME** — the only user. Comfortable with spreadsheets, not technical. Today they maintain salary data in multiple Excel files, which is tedious, error-prone, has no audit trail, and makes cross-country questions slow to answer.

## Questions the HR Manager must be able to answer

1. How many people do we employ, and what is our total annual payroll (in USD)?
2. What do we pay in each country — min, max, average, median?
3. What do we pay for a given job title within a country (e.g. "Software Engineer in India")?
4. How do headcount and average pay compare across departments?
5. What has an individual employee's salary been over time, and why did it change?

## Scope & features (in)

**Employee management**
- Browse all employees in a paginated table with search (name, email, employee code), filters (country, department, job title) and sorting.
- View an employee's details and salary history.
- Add, edit and remove employees, with validation of required fields.
- Change an employee's salary via a dedicated action that requires a reason and effective date; every change is recorded in the salary history.

**Salary insights**
- Org-wide summary: headcount, total payroll, average and median salary (USD).
- Per-country statistics in local currency, plus USD average for comparison.
- Per-job-title statistics within a selected country.
- Per-department headcount and average salary (USD).

**Data**
- Employee fields: employee code, full name, email, job title, department, country, employment type, hire date, annual gross salary, currency.
- Salaries are stored in the employee's **local currency**; currency is determined by country (one currency per country).
- Org-wide figures are converted to USD using a **fixed exchange-rate snapshot**.
- A seed script that generates 10,000 realistic employees deterministically.

**Quality**
- Built test-first (TDD) on backend and frontend; a few Playwright end-to-end tests cover critical flows.
- Responsive enough on a 10,000-row dataset: list and insights pages load in well under a second locally (server-side pagination, SQL aggregation, indexes).

## Deliberately out of scope (and why)

| Left out | Reasoning |
|---|---|
| Authentication & roles | Single persona and a one-day timebox. Adds significant surface area without demonstrating anything new about the core problem. First thing to add before any real deployment. |
| Live exchange rates | Requires an external dependency and makes insights non-deterministic (harder to test). A dated snapshot is honest and sufficient for comparison. |
| Payroll processing, taxes, payslips, bonuses, benefits | A different product. The problem statement is about managing and understanding salary data, not paying people. |
| Excel/CSV import & export | Valuable for migrating off Excel, but the seed script covers the data need for this exercise. Strong "next step". |
| Multiple currencies per country / per employee | Rare edge case; one currency per country keeps the model and insights simple. |
| Soft delete / employee lifecycle (terminations, rehires) | Hard delete with cascading history is acceptable for this scope; a real system would archive instead. |
| Approval workflows for salary changes | Requires multiple personas; the audit trail covers traceability for now. |
| Multi-tenancy, i18n, production deployment | Not needed to demonstrate the solution; config is environment-driven so deployment can follow. |

## Assumptions

- Salary means **annual gross base salary**.
- Roughly 8–10 countries, a handful of departments, and ~20 job titles are representative.
- Exchange rates are a snapshot as of the build date and are labelled as such in the UI.

## Success criteria

- The HR Manager can find any employee in seconds and update their salary with a recorded reason.
- All five questions above can be answered from the UI without exporting data.
- Core logic is covered by fast, deterministic tests, and the commit history shows test-first development.
