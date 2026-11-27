# Phase 0E — Organization Invitations (API increment)

This increment builds invitation management APIs on top of the verified Phase 0D baseline. Local email uses Django's console backend: invitation messages and links appear in the backend container logs. A production SMTP/provider configuration is intentionally not included.

## Install
1. Back up your current Phase 0D project.
2. Extract this package and copy/merge the included `opinionbunch_marketplace` folder into your active project, replacing included files.
3. Start/rebuild: `docker compose up --build`.
4. Create migrations: `docker compose exec backend python manage.py makemigrations organizations`.
5. Apply: `docker compose exec backend python manage.py migrate`.
6. Open Swagger: `http://localhost:8000/api/docs/`.

## Endpoints
- `GET /api/v1/organizations/{org_id}/invitations/` — owner/admin list invitations.
- `POST /api/v1/organizations/{org_id}/invitations/` — invite email and role (`admin`, `manager`, `member`, `viewer`). Invitation expires in 7 days.
- `POST /api/v1/organizations/{org_id}/invitations/{invitation_id}/` — resend (rotates token and expiry).
- `DELETE /api/v1/organizations/{org_id}/invitations/{invitation_id}/` — cancel pending invitation.
- `POST /api/v1/organizations/invitations/accept/` — authenticated invited user accepts with `token` in JSON. Email must match invitation.

## Local email testing
The console email backend prints the email, including the accept link, in backend logs. Run `docker compose logs -f backend`, copy the token from the link, and use it in the acceptance endpoint.

## Security notes
- Token is random and stored as SHA-256 hash.
- Token acceptance requires authenticated user with matching email.
- Token expires after 7 days.
- Only owner/admin can invite, list, resend, or cancel.
- Owner role cannot be assigned via invitation.
- Duplicate active member and duplicate pending invitation are blocked.

## Testing checklist
1. Owner/Admin creates invitation: expect `201`.
2. Non-admin creates invitation: expect `403`.
3. Invite same email twice while pending: expect `400`.
4. Active member email invite: expect `400`.
5. Invitee accepts with matching account/email and token: expect `200`, membership active.
6. Different user attempts token: expect `403`.
7. Invalid token: expect `404`.
8. Expired token: expect `400` and invitation marked expired.
9. Resend pending invitation: expect `200`; old token invalid, new token in email logs.
10. Cancel invitation: expect `204`; canceled token cannot be accepted.
11. Cross-organization invitation IDs: expect `404`.

## Current scope
This is the API/backend invitation increment. A dedicated frontend team-management invitation screen and email-provider integration are the next UI/integration increment.
