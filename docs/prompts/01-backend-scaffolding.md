# Phase 1 — Backend Scaffolding

Tool: Cursor agent (Claude). Prompts are verbatim, lightly cleaned of voice-typing errors. Each is followed by a one-line description of the AI's response.

---

**1.**
> I added the .gitignore file, set up the backend Nest application, and installed the packages for config, TypeORM and Swagger. I also set up a .env.example and .env file. Now give me the commands to run for the databases and other setup for Phase 1.

→ Reviewed the manual setup, fixed `.gitignore` (it was ignoring `.env.example`), filled `backend/.env.example`, and gave the commands to create the app and test databases.

**2.**
> The above changes are done and committed; we can move on to complete the phase changes.

→ Wired ConfigModule + TypeORM (test DB chosen via `NODE_ENV=test`, `synchronize: false`), `/api` prefix, strict ValidationPipe, Swagger at `/api/docs`, a `createTestApp` helper, removed the Nest sample code, and wrote the failing `GET /api/health` e2e test; smoke run revealed a wrong DB password in `.env`.

**3.**
> Yes, the password is fixed now.

→ Found the real password had been committed in `.env.example` (unpushed) and restored the placeholder; found Jest needs Node ≥ 24.9 for ESM-only Nest 12 and pinned Node 26; confirmed red (404), implemented `HealthModule` with a `SELECT 1` check → green.

**4.**
> Let's move to Phase 2.

→ Noted the password history clean-up was still pending and `tsbuildinfo` was tracked; deferred the optional 503 slice; started Phase 2 (logged in `02-data-model.md`).
