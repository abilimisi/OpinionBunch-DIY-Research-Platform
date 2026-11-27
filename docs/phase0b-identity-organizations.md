# Phase 0B — Identity & Organizations

## Included
- Custom Django user model using email as login identifier
- Signup API with Django password validation
- JWT access and refresh tokens
- Authenticated `me` endpoint
- Client/vendor organization creation (internal organizations blocked from public endpoint)
- Owner membership automatically created for organization creator
- Membership list for current user
- Admin registration for users, organizations, memberships

## API
- `POST /api/v1/auth/signup/` — email, username, password, first_name, last_name
- `POST /api/v1/auth/token/` — email + password; returns access and refresh
- `POST /api/v1/auth/token/refresh/` — refresh token
- `GET /api/v1/auth/me/` — requires Bearer access token
- `POST /api/v1/organizations/` — authenticated; name and org_type (`client` or `vendor`); slug generated, caller becomes owner
- `GET /api/v1/organizations/mine/` — memberships for signed-in user

## Apply the initial migrations (important)
Custom user model is configured before the first migration. Run from project root:

```powershell
docker compose down
docker compose up --build
```
In a second terminal, also at project root:

```powershell
docker compose exec backend python manage.py makemigrations identity organizations
docker compose exec backend python manage.py migrate
docker compose exec backend python manage.py createsuperuser
```

Use your email for the superuser prompt. This is local development only. Never use the scaffold's development secrets in production.

## Notes / next hardening
This milestone provides organization membership foundations, not complete tenant isolation across every future domain. Every future tenant-owned queryset must be scoped by organization membership and permission checks. Add invitation acceptance, email verification, password reset, throttling, audit events, custom roles, and automated tenant-isolation tests before production.
