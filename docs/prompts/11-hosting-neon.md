# Post-wrap-up — Hosting on Neon Postgres

Tool: Cursor agent (Claude). Prompts are verbatim, lightly cleaned of voice-typing errors. Each is followed by a one-line description of the AI's response.

---

**1.**
> As you know, currently we are connecting with a local Docker Postgres server, right? But now I want that because I'm going to host this backend and frontend. So, I want to connect this with a Neon Postgres. So, what changes should I need to do for this, and what value should I extract from Postgres Neon, so that it will connect easily? Also, like should I have to create those databases in Neon or it will get created automatically? tell me the steps which need to be do.

→ Explained that Neon needs SSL (a code change), which connection values map to which env vars, that Neon creates `neondb` but tables/data come from `migration:run` + `seed`, and that the test DB should stay local.

**2.**
> Okay, I got it, but you told me that we have to create two databases, right? for test also we have to create one, or only the database main is enough here. Also, like this is my connection string you can you modify the ENVs and code if needed.

→ Confirmed only the main DB is needed on Neon; test-first added `DATABASE_SSL` support and `.env.test` precedence under `NODE_ENV=test` (D-27); migrated and seeded Neon (10k employees); 123 unit + 60 integration tests green (integration on local Docker).
