# Database Setup (PostgreSQL) — Deliver DATABASE_URL(s)

Purpose
- Provision a PostgreSQL database and provide Claude with DATABASE_URL for each environment (Dev, Staging, Prod) so work can proceed without pauses.

Prerequisites
- A Postgres provider account. Recommended: Supabase (free tier). Alternatives: Neon, Render, RDS, local Postgres.

Steps (Supabase recommended)
1) Create Supabase project
- Go to https://supabase.com → New Project → choose organization, region, and project name → wait for provisioning.

2) Retrieve Postgres connection string
- In your Supabase project: Settings → Database → Connection string (URI).
- Copy the full URI containing user, password, host, port, and database name.
- Ensure it includes `?schema=public`. If not present, append `?schema=public`.
I got it: postgresql://postgres:[YOUR-PASSWORD]@db.phrtllbzckjhamsesmwa.supabase.co:5432/postgres?schema=public

3) Optional: Separate DBs per environment
- Create additional projects/DBs for staging/prod if you prefer isolation.
- Otherwise you may reuse one DB for early stages (not recommended for production).

4) Verify connectivity (recommended)
- In Supabase SQL editor: run `SELECT now();` → confirm it executes.
- (Optional) Test locally with any Postgres client using the URI.

What to provide to Claude
- The final DATABASE_URL values (per environment) to be set as environment variables in the app host.

Template (fill in)
- DEV_DATABASE_URL=
- STAGING_DATABASE_URL=   # optional
- PROD_DATABASE_URL=      # optional

Acceptance criteria
- All required DATABASE_URL values are present and valid (successful connection).
