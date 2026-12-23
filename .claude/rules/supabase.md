---
paths:
  - "supabase/**"
  - "scraper/db/**"
---

# Supabase rules

- Schema changes go through a SQL file in `supabase/migrations/`, named `YYYYMMDDHHMM_<slug>.sql`.
- Agents may write the migration file. Applying it is a manual action by the user (SQL Editor). Never run it from an agent.
- Every migration is idempotent where possible (`IF NOT EXISTS`, `CREATE OR REPLACE`).
- Every schema change lists in the plan: affected tables, columns, indexes, RLS policies, and the frontend and scraper code that reads them.
- The anon key is public and may be committed. Service keys never leave GitHub Secrets or the local `.env`.
- Keep `README.md` and CLAUDE.md schema descriptions in sync with the migrations in the same change.
