# Phase 0D — RBAC & Organization Security

## Roles
- **Owner**: full organization control; can manage owners and transfer ownership.
- **Admin**: manage members except owner privilege; cannot promote to owner or remove owner.
- **Manager**: operational role; not permitted to administer membership in this phase.
- **Member**: standard member.
- **Viewer**: read-only role baseline; application-specific permissions will be enforced as modules are introduced.

## API
- `GET /api/v1/organizations/mine/` — current user's active memberships.
- `GET /api/v1/organizations/{org_uuid}/members/` — members, only active organization members.
- `POST /api/v1/organizations/{org_uuid}/members/` — add existing account by email and role (Owner/Admin only). Body: `email`, `role`.
- `PATCH /api/v1/organizations/{org_uuid}/members/{membership_id}/` — change role (Owner/Admin; owner privilege changes are Owner-only). Body: `role`.
- `DELETE /api/v1/organizations/{org_uuid}/members/{membership_id}/` — suspend membership; Owner/Admin; owners require Owner and last owner is protected.

**Note:** This increment adds members who already have accounts. Tokenized email invitations and acceptance flows are a separate implementation.

## Security behavior
- Organization UUIDs are scoped by active membership on every member endpoint.
- Inactive organizations and suspended memberships cannot access endpoints.
- Admin cannot grant or revoke Owner privileges.
- Last active Owner cannot be suspended.
- Membership removal is soft suspension (preserves history).

## Install/update
1. Back up the project folder.
2. Merge the package files into the current project, replacing only the included files.
3. `docker compose up --build`
4. In another terminal: `docker compose exec backend python manage.py makemigrations organizations`
5. `docker compose exec backend python manage.py migrate`
6. Swagger: `http://localhost:8000/api/docs/`

## API test scenarios
1. User A creates organization; owner membership appears.
2. A creates another account B; owner adds B as viewer via POST members endpoint.
3. B can GET member list but POST/PATCH/DELETE as viewer is denied.
4. Admin cannot set role to owner or alter owner membership.
5. Owner can promote a member to admin and transfer owner role.
6. Last active owner cannot be suspended.
7. User outside organization gets 404 for its member endpoints (does not leak organization existence).
8. Suspended membership gets 404 and cannot access.
9. Anonymous requests are denied.

## Scope boundary
This is a security foundation. Future project, research, vendor, respondent, and billing APIs must use the same organization-scoped authorization pattern and role permission matrix.
