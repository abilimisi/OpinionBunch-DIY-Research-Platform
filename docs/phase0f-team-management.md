# Phase 0F — Organization Team Management UI

## Added
- Organization selector for team-management context
- Member list with role and status display
- Invite-by-email form for owner/admin roles
- Pending and historical invitation list
- Resend and cancel invitation actions
- Role update controls
- Remove-member action with confirmation
- API service methods for existing organization endpoints
- Responsive styling for desktop and mobile layouts

## Backend endpoints used
- `GET /api/v1/organizations/{org_id}/members/`
- `PATCH /api/v1/organizations/{org_id}/members/{member_id}/`
- `DELETE /api/v1/organizations/{org_id}/members/{member_id}/`
- `GET /api/v1/organizations/{org_id}/invitations/`
- `POST /api/v1/organizations/{org_id}/invitations/`
- `POST /api/v1/organizations/{org_id}/invitations/{invitation_id}/` (resend)
- `DELETE /api/v1/organizations/{org_id}/invitations/{invitation_id}/` (cancel)

## Install
Copy the `frontend` folder from this package into your existing project, replacing the frontend source files. No backend migrations or backend changes are required for Phase 0F.

Then run:

```powershell
docker compose up --build
```

Open `http://localhost:5173`, sign in, select an organization in the **Organization team** section, and test member and invitation actions. Owner/admin permissions are also enforced by the backend; UI visibility is not the security boundary.
