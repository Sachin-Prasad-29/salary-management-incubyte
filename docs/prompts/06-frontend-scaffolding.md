# Phase 7 — Frontend scaffolding

Tool: Cursor agent (Claude). Prompts are verbatim, lightly cleaned of voice-typing errors. Each is followed by a one-line description of the AI's response.

---

**1.**
> We're continuing the ACME salary management app (Incubyte assessment). The backend (Phases 0–6) is complete and committed. We're now starting the frontend, from Phase 7. [full onboarding: read AGENTS.md, plan, architecture §4–5, testing strategy, decision log UI-relevant decisions, git log; batch TDD workflow; log prompts; confirm plan before writing files]

→ Summarised frontend scope (Phases 7–10), Phase 7 chore scaffolding then batch-TDD for formatMoney + API client, and confirmed working agreements; waited for go-ahead before writing files.

**2.**
> Before we start I say we have not discussed properly how the frontend should be — how many routes/pages, what the windows should be, how the UI should look, what theme it should follow. Do you have an idea how we are going to do it? Or give me a prompt I can research the UI part (e.g. Stitch / Google); I will research theming (dark/light, colours, buttons) and bring that back. Give me the pages idea and a prompt for a UI design site.

→ Outlined the three routes/screens and key UI windows, recommended a lean light HR-admin direction for the one-day build, and provided a Stitch-ready multi-screen design prompt covering Insights, Employees list, and Employee detail.

**3.**
> In the prompt, do I need to mention the UI which we are going to use, like we are going to use a Mantine UI in React? Because maybe Stitch is going to use a very different structure?

→ Yes — add a Mantine implementation constraint so Stitch designs map to AppShell/Table/Modal patterns instead of custom layouts.

**4.**
> For frontend should I use oxlint or eslint?

→ ESLint for frontend (matches Phase 7 plan + Vite template); keep oxlint on the backend only.

**5.**
> For Phase 7 give me all commands and code I will do it myself.

→ Provided a full DIY Phase 7 guide: chore scaffolding commands + file contents, then red specs for formatMoney/API client, then green implementations, with exact commit commands at each checkpoint.

**6.**
> DO the step 6

→ Finished Vite step 6: `defineConfig` from `vitest/config`, proxy + Vitest options, `test`/`test:watch` scripts, and `vitest/globals` in `tsconfig.app.json`.

**7.**
> do the part 8 and part 9

→ Added AppShell + routes (Insights, Employees, Employee detail), replaced Vite boilerplate; fixed MSW 3 (`onUnhandledFrame`, `msw/http`) and `passWithNoTests`; smoke-checked build, empty Vitest run, routes, and `/api` proxy → health 200.

**8.**
> For the code present, we get this error: `'err' is of type 'unknown'.` Fix it, verify, and then give a concise explanation. @frontend/src/api/client.test.ts:41-44

→ Narrowed caught errors with `instanceof ApiError` so `statusCode`/`message` access type-checks; ApiError tests pass.

**9.**
> Fix formatMoney INR assertion failure (expected ₹18,50,000.00, got ₹1,850,000.00).

→ Used `en-IN` for INR (Indian grouping) while keeping `en-US` for other currencies; formatMoney tests green.

**10.**
> Fix buildQuery encoding assertion (expected %20, got +).

→ Aligned test with URLSearchParams form-urlencoded space encoding (`+`); full frontend suite green.

**11.**
> Before Phase 8: use this UXMagic UI design as the live application style — frames Insights `6b143739d2f810736683a5c3`, Employees `…a5c7`, Employee Detail `…a5cb`. Match with Mantine; follow this style for any UI components.

→ Pulled frames via UXMagic MCP; locked tokens into `theme.ts`, restyled AppShell to the left-nav design, recorded D-25; noted mock-only extras (Export, Manage columns, fake deltas) we will not build.

**12.**
> Lets start with Phase 8 — before proceeding tell me the steps you will follow.

→ Outlined Phase 8 batch-TDD plan (employees list → detail → forms/modals), commit checkpoints, UXMagic styling constraints, and waited for go-ahead.
