# Phase 10 — Playwright E2E

Tool: Cursor agent (Claude). Prompts are verbatim, lightly cleaned of voice-typing errors. Each is followed by a one-line description of the AI's response.

---

**1.**
> Lets do the Phase 10 First we will install on both backend and frontend when we will add Journey

→ Installed `@playwright/test` + Chromium in frontend only (per architecture); added `playwright.config.ts` with `webServer` starting Nest (`/api/health`) and Vite; scripts `test:e2e` / `test:e2e:ui`; empty `e2e/` ready for journeys next.

**2.**
> WE can do three journeys

→ Added insights + employees Playwright journeys (headcount/country rows; search → change salary → history; add → search), global seed setup, Mantine Select helper; 3/3 e2e green.
