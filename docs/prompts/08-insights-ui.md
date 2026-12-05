# Phase 9 — Frontend: insights UI

Tool: Cursor agent (Claude). Prompts are verbatim, lightly cleaned of voice-typing errors. Each is followed by a one-line description of the AI's response.

---

**1.**
> Phase 9 — Insights UI lets do Red batch for all then we will do green

→ Wrote failing InsightsPage specs (summary cards, by-country table/chart, by-job-title with country selector, by-department chart) plus fixtures/handlers; confirmed red (5 failed, 32 existing passed).

**2.**
> Phase 9 green we can do this now

→ Implemented insights API client, hooks, and InsightsPage (summary cards, country table + bar chart, job-title Select + table, department chart); hardened jsdom chart metrics and awaited assertions; all 37 frontend tests green and build clean.
