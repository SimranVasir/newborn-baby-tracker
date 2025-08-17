# Google OAuth — Deliver GOOGLE_CLIENT_ID/SECRET and Redirect URIs

Purpose
- If you want Google sign-in, create OAuth credentials and supply the Client ID/Secret and redirect URIs so Claude can enable the provider without pausing.

Prerequisites
- A Google account with access to Google Cloud Console.

Steps
1) Create Google Cloud project
- Visit https://console.cloud.google.com → Select/Create a project.

2) Configure OAuth consent screen
- APIs & Services → OAuth consent screen → User Type: External (typical) → fill app details.
- While in testing mode, add your Google account as a Test User.

3) Create OAuth client credentials
- APIs & Services → Credentials → Create Credentials → OAuth client ID.
- Application type: Web application.
- Add Authorized redirect URIs for each environment:
  - DEV: `https://YOUR_DEV_URL/api/auth/callback/google`
  - STAGING: `https://YOUR_STAGING_URL/api/auth/callback/google`
  - PROD: `https://YOUR_PROD_URL/api/auth/callback/google`
- Save and capture the Client ID and Client Secret.

4) (Optional) Verification
- For wider public access later, complete Google verification steps if required.

What to provide to Claude
- GOOGLE_CLIENT_ID
- GOOGLE_CLIENT_SECRET
- The exact redirect URIs configured per environment

Template (fill in)
- GOOGLE_CLIENT_ID=
- GOOGLE_CLIENT_SECRET=
- DEV_GOOGLE_REDIRECT_URI=
- STAGING_GOOGLE_REDIRECT_URI=
- PROD_GOOGLE_REDIRECT_URI=

Acceptance criteria
- Redirect URIs exactly match your deployed URLs plus `/api/auth/callback/google`. Test sign-in succeeds for a test user post-deploy.
