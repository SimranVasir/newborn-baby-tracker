# Project Preferences — One-Time Decisions (No Keys)

Purpose
- Document choices so Claude can proceed without clarifications during implementation and deployment.

Decisions (check or fill)
- Authentication methods to enable:
  - [ ] Credentials provider only
  - [ ] Google OAuth
  - [ ] GitHub OAuth
  - [ ] Both Google and GitHub
- Environments to configure now:
  - [ ] Development
  - [ ] Staging/Preview
  - [ ] Production
- Auth enforcement (middleware):
  - [ ] Enforce now
  - [ ] Defer
- Multi-baby sharing (BabyAccess):
  - [ ] Include now
  - [ ] Defer
- Target hosting platform:
  - [ ] Vercel
  - [ ] Other (specify): __________
- Special constraints (if any):
  - e.g., “Keep credentials login”, “Use default NextAuth sign-in”, “Implement /login page”, etc.

What to provide to Claude
- A filled checklist or a short paragraph with your decisions.

Acceptance criteria
- Preferences are complete and unambiguous, covering all branching decisions Claude may encounter.
