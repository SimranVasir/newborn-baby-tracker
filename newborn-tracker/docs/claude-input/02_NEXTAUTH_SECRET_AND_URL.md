# NextAuth Secret and URL — Deliver NEXTAUTH_SECRET and NEXTAUTH_URL

Purpose
- Provide the required NextAuth variables so authentication works in all environments without manual intervention during implementation.

Prerequisites
- Planned app URLs (local dev, staging, production). Hosting guide will help obtain staging/prod URLs.

Steps
1) Generate NEXTAUTH_SECRET (per environment)
- Create a secure random value (≥ 32 bytes) via a password manager or command-line generator.
- Keep one distinct secret per environment (Dev/Staging/Prod).

2) Determine NEXTAUTH_URL (per environment)
- DEV: `http://localhost:3000` (or your dev tunnel URL)
- STAGING: your staging deployment URL (e.g., Vercel Preview URL)
- PROD: your production deployment URL (e.g., `https://yourapp.vercel.app` or custom domain)

What to provide to Claude
- NEXTAUTH_SECRET and NEXTAUTH_URL for each environment to configure.

Template (fill in)
- DEV_NEXTAUTH_URL=
http://localhost:3000
- DEV_NEXTAUTH_SECRET= 
Q+DWqxHQaVJEulfNeS8q9UhU3YNZdwEY5L9MnBFTpBE=
- STAGING_NEXTAUTH_URL=   # optional
- STAGING_NEXTAUTH_SECRET= # optional
- PROD_NEXTAUTH_URL=      # optional
- PROD_NEXTAUTH_SECRET=   # optional

Acceptance criteria
- Values exist for each environment being set up and match routable URLs; secrets are high-entropy and stored securely.
