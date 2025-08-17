# GitHub OAuth — Deliver GITHUB_CLIENT_ID/SECRET and Callback URLs

Purpose
- If you want GitHub sign-in, create an OAuth App and provide the Client ID/Secret and callback URLs so Claude can enable the provider without pausing.

Prerequisites
- A GitHub account.

Steps
1) Create an OAuth App
- Visit https://github.com/settings/developers → OAuth Apps → New OAuth App.
- Application name: your app name.
- Homepage URL: your app base URL (e.g., production URL).
- Authorization callback URL(s) (per environment):
  - DEV: `https://YOUR_DEV_URL/api/auth/callback/github`
  - STAGING: `https://YOUR_STAGING_URL/api/auth/callback/github`
  - PROD: `https://YOUR_PROD_URL/api/auth/callback/github`

2) Generate Client Secret and note the Client ID
- Store both securely.

3) Update callback URLs as needed
- You can edit the OAuth App later to add/change environments.

What to provide to Claude
- GITHUB_CLIENT_ID
- GITHUB_CLIENT_SECRET
- The exact callback URLs configured per environment

Template (fill in)
- GITHUB_CLIENT_ID=
- GITHUB_CLIENT_SECRET=
- DEV_GITHUB_CALLBACK_URL=
- STAGING_GITHUB_CALLBACK_URL=
- PROD_GITHUB_CALLBACK_URL=

Acceptance criteria
- Callback URLs exactly match your deployed URLs plus `/api/auth/callback/github`. Test sign-in succeeds post-deploy.
