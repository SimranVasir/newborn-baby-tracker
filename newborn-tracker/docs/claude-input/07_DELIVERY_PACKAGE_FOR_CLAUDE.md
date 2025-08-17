# Delivery Package for Claude — All Inputs in One Place

Purpose
- Aggregate all values so Claude can configure environments, complete auth/persistence tasks, and deploy without pausing to request credentials or decisions.

Include (by environment)

Required
- DATABASE_URL=
- NEXTAUTH_URL=
- NEXTAUTH_SECRET=

Optional (if enabling OAuth)
- GOOGLE_CLIENT_ID=
- GOOGLE_CLIENT_SECRET=
- GITHUB_CLIENT_ID=
- GITHUB_CLIENT_SECRET=

Hosting metadata
- Hosting platform: (e.g., Vercel)
- Project slug/name=
- Deployment URLs:
  - DEV_URL=
  - STAGING_URL=
  - PROD_URL=

Preferences (from 06_PROJECT_PREFERENCES.md)
- Summarize your selections clearly.

Acceptance criteria
- This single file contains everything needed for Claude to execute end-to-end without further input.
