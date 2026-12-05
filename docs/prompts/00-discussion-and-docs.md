# Phase 0 — Discussion & Documentation

Tool: Cursor agent (Claude). Prompts are verbatim, lightly cleaned of voice-typing errors. Each is followed by a one-line description of the AI's response.

---

**1.**
> So I just cloned this empty folder from my GitHub account, which I created to submit the assessment for my interview round. A company has given me a task in which I have to build the backend and frontend. The backend should be written in NestJS and the frontend should be React + Vite. The company is very focused on TDD, so we will follow a path where we first write the test cases and then implement the feature — in both frontend and backend if possible. In the NestJS backend we'll use Postgres; I'm already running Postgres in Docker, so we will use that. For Postgres we are using TypeORM. We will not do anything as of now. We will first have a good discussion, then come up with a plan, and then implement the project based on that plan. This is the job description and assessment:
>
> *[Full assessment brief and Incubyte job description pasted here — goal: salary management for 10,000 employees across countries, HR Manager persona, one-page requirements doc, seed script, tests, incremental commits, artifacts.]*

→ Inspected the empty repo and Docker Postgres (port 5431), summarised what Incubyte evaluates, surfaced the multi-currency problem, proposed architecture, test layers and out-of-scope items, and asked six decision questions.

**2.** *(Answers to the decision questions)*
> Currency: store local currency + static FX table, per-country and org-wide USD insights. Auth: none. Salary history: include. UI library: Mantine. Deployment: as of now keep it on the local machine, we will decide later. Playwright E2E: yes.

→ Confirmed decisions, proposed a draft data model and rough phases, asked about deadline and extra HR questions.

**3.**
> I have only one day, so definitely we are not thinking of a production-level application. I want you to create documentation in a docs folder. There is a chance the context of this chat will get overcrowded, so the documentation should be such that when I open a new chat and pass those documents, it will be able to understand the project. Let's start with documentation, one by one: first requirements, then architecture, decision log and all the things. Before starting, can you give me the rough APIs we are going to create in the backend and what they are for?

→ Listed ~13 endpoints (employees, salary change, history, insights, meta, health), moved exchange rates to a config file for the timebox, and proposed `AGENTS.md` plus a numbered docs set.

**4.**
> Let's build AGENTS.md first.

→ Checked the Postgres container env and wrote `AGENTS.md` (project summary, stack, environment, core decisions, API overview, working agreements, docs index).

**5.**
> I will commit by myself, but keep reminding me when I need to commit.

→ Added the "user commits, agent reminds" rule to `AGENTS.md` and drafted `docs/01-requirements.md`.

**6.**
> Before moving to the next doc I have a question: how will we seed the 10,000? Do we have to create a dummy Excel and a script to store data in both tables?

→ Explained a pure, deterministic generator (fixed faker seed, salary bands × country multiplier, history rows, batched transactional insert) instead of an Excel import.

**7.**
> Okay, let's create docs/02.

→ Wrote `docs/02-architecture.md` (system diagram, module structure, ER model, full API contract, frontend pages, seeding, config, performance) and flagged the country-editability issue.

**8.**
> In this page, in the backend structure, I am not able to see any test file.

→ Added unit spec, integration test and Playwright file locations with their purpose to both backend and frontend structures.

**9.**
> Let's move to next.

→ Wrote `docs/03-decision-log.md` with 21 decisions (context → decision → trade-offs) and made country non-editable (D-08).

**10.**
> Let's build the next.

→ Wrote `docs/04-testing-strategy.md` (layers, determinism rules, TDD commit rhythm, ~35-item test backlog, commands).

**11.**
> Generate next.

→ Wrote `docs/05-implementation-plan.md` (11-hour timebox, cut list, phase checklists, resume instructions) and made it the single progress tracker.

**12.**
> Yes, create the file, and we will start tracking after this once we start Phase 1.

→ Wrote `docs/06-ai-usage.md` (tools, workflow, guardrails, key prompts, human corrections, per-phase build log).

**13.**
> Just a question: where are you going to store the prompts or instructions used with AI tools?

→ Explained `AGENTS.md` (standing instructions) and `06-ai-usage.md` (curated summary), and proposed a `docs/prompts/` folder for verbatim prompts per phase.

**14.**
> Yes, go with docs/prompts/ — add a file for each phase, with a one-line description of the response.

→ Created this file, linked the folder from `06-ai-usage.md`, and added a prompt-logging rule to `AGENTS.md`.
