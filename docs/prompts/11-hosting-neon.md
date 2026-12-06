# Post-wrap-up — Hosting on Neon Postgres

Tool: Cursor agent (Claude). Prompts are verbatim, lightly cleaned of voice-typing errors. Each is followed by a one-line description of the AI's response.

---

**1.**
> As you know, currently we are connecting with a local Docker Postgres server, right? But now I want that because I'm going to host this backend and frontend. So, I want to connect this with a Neon Postgres. So, what changes should I need to do for this, and what value should I extract from Postgres Neon, so that it will connect easily? Also, like should I have to create those databases in Neon or it will get created automatically? tell me the steps which need to be do.

→ Explained that Neon needs SSL (a code change), which connection values map to which env vars, that Neon creates `neondb` but tables/data come from `migration:run` + `seed`, and that the test DB should stay local.

**2.**
> Okay, I got it, but you told me that we have to create two databases, right? for test also we have to create one, or only the database main is enough here. Also, like this is my connection string you can you modify the ENVs and code if needed.

→ Confirmed only the main DB is needed on Neon; test-first added `DATABASE_SSL` support and `.env.test` precedence under `NODE_ENV=test` (D-27); migrated and seeded Neon (10k employees); 123 unit + 60 integration tests green (integration on local Docker).

**3.**
> So now if we have application in local also, so it will be pointing to neon only, right?

→ Yes for `dev`/migrations/seed; backend integration tests stay on Docker; warned that Playwright's global seed now resets Neon.

**4.**
> Do I need to, like, add the test DB in Neon also? Like is it a good practice, or I have to just keep it in local only to be better?

→ Recommended keeping the test DB local (safety, speed, no cold starts, free-tier limits); CI would use a Postgres container or a throwaway Neon branch.

**5.**
> I want to deploy the whole application, backend and frontend, in Cloud Run. What do you think? We will dockerize the app and try to send as small an image as possible to Artifact Registry and from there deploy to Cloud Run. Does this plan work or do you have any other plan? I have a GCP account and the Cloud Run, Artifact Registry etc. APIs are already enabled.

→ Compared one service / two services / Firebase + Cloud Run; user chose one service built locally. Test-first added `serveClient` (static files + SPA fallback, JSON 404 for unknown `/api`); multi-stage Dockerfile on plain Alpine (~84 MB compressed), verified against Neon; README deploy steps and D-28.
