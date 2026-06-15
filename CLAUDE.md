@AGENTS.md

## Supabase

- **Running migrations:** Use `supabase db query --linked < file.sql` or pipe with `cat file.sql | supabase db query --linked`. Do NOT use `psql` directly — the DB is IPv6-only and most machines can't route to it. The Supabase CLI handles the connection.
- **Project ref:** `bvlnwsexjdzsprqddypb`
- **Env vars** are in `.env.local` (gitignored). Keys: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`.
- For data operations (reads, inserts, updates), use the REST API with the service role key.
- For schema changes (CREATE TABLE, ALTER, etc.), use `supabase db query --linked`.
