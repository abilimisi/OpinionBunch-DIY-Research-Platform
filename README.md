# Opinion Bunch AI Research Marketplace — Phase 0 Starter

A clean foundation for the new platform. The existing system is a business reference and remains separate.

## Stack
- Django + Django REST Framework
- React + TypeScript + Vite
- PostgreSQL
- Redis (Celery will be wired in the next foundation iteration)
- Docker Compose

## Start locally
1. Install Docker Desktop.
2. From this directory run: `docker compose up --build`
3. Frontend: http://localhost:5173
4. API health: http://localhost:8000/api/v1/health/
5. API docs: http://localhost:8000/api/docs/

## Current scaffold status
This is an initial development scaffold, not production-ready. Identity/organization models, Celery configuration, migrations, test suites, CI and production settings are next in Phase 0.

## Phase 0B — Identity and organizations

See `docs/phase0b-identity-organizations.md`. This update introduces the custom email-based user model, JWT auth endpoints, client/vendor organization creation, memberships, and Django admin registrations. **Apply migrations before continuing feature work.**


## Phase 0D — RBAC & Organization Security
See `docs/phase0d-rbac-org-security.md` for endpoints, installation, and test scenarios.


## Phase 0E — Invitations
See `docs/phase0e-invitations.md` for installation, endpoints and tests.


## Phase 0E.1 corrections
- Added a forward-only, safe repair migration that creates the Invitation table only when missing. It does not drop existing data on reverse.
- Improved OpenAPI/Swagger documentation for invitation create/list/resend/cancel/accept endpoints.
- Run `docker compose exec backend python manage.py migrate` to apply the repair migration.


## Phase 0G — Invitation onboarding and email configuration

- Invitation links open the frontend at `/accept-invitation?token=...`.
- The invitee can choose Create account or Sign in, using the invited email.
- After authentication, the frontend accepts the invitation automatically.
- Local development uses Django Console Email Backend: invitation content/link is printed in backend logs.
- Real email is not enabled until a verified sending domain and provider credentials are configured.
- `.env.example` documents the future SMTP/Resend setup. Do not commit real secrets.


## Frontend structure refactor
See `frontend/src/STRUCTURE_README.md` for the reorganized frontend architecture. API modules and styles are separated while the current workspace controller is preserved to minimize behavior changes.
