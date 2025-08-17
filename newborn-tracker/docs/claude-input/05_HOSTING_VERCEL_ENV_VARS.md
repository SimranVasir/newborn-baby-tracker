# Hosting (Vercel) & Environment Variables — Deliver Project URLs and Confirm Env Vars

Purpose
- Provide hosting URLs and confirm all required environment variables are added in Vercel for each environment so Claude can deploy without pauses.

Prerequisites
- Vercel account and access to your repository.

Steps
1) Create Vercel project
- Go to https://vercel.com → New Project → Import your Git repository.
- If the app is inside a subfolder, set the root directory to `newborn-tracker`.
- Framework preset: Next.js.

2) Add environment variables (Project Settings → Environment Variables)
- For Development, Preview, and Production, add:
  - DATABASE_URL
  - NEXTAUTH_URL
  - NEXTAUTH_SECRET
  - (Optional) GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET
  - (Optional) GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET

3) Deploy
- Trigger a build and confirm success.

4) Obtain deployment URLs
- Preview URLs (auto-generated for branches/PRs).
- Production URL (e.g., `https://yourapp.vercel.app`).

5) Optional: Custom domain
- Add a custom domain under Project Settings → Domains.
- If you switch domains, update NEXTAUTH_URL and OAuth redirect/callback URLs accordingly.

What to provide to Claude
- Vercel project name/slug.
- Final deployment URLs per environment.
- Confirmation that all env vars are set correctly in Vercel.

Template (fill in)
- Vercel project slug/name=
- DEV_URL=
- STAGING_URL=
- PROD_URL=
- Env vars confirmed set in Vercel (list envs):
  - Development: yes/no
  - Preview: yes/no
  - Production: yes/no

Acceptance criteria
- At least one successful build exists; URLs are known; env vars match your generated values across environments.
