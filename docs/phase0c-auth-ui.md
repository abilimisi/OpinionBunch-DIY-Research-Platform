# Phase 0C — Frontend authentication and organization workspace

## Included
- React login and account-creation forms wired to the existing Django API.
- JWT access/refresh tokens stored in `sessionStorage` for this development milestone (tab/session scoped; production must move to a safer cookie-based approach).
- Authenticated profile and organization membership loading.
- Organization dashboard and create Client/Vendor organization modal.
- API errors displayed in the UI; sign-out clears local session tokens.
- Organization `slug` is read-only in the API serializer and generated server-side.

## Run
1. Stop the currently running stack (`Ctrl+C` in its terminal).
2. Replace the existing project folder with this Phase 0C ZIP (back up first).
3. Run `docker compose up --build` from the project root.
4. Open `http://localhost:5173`.
5. Sign in with the account already created via Swagger, or switch to Create account.
6. After login, create a Client or Vendor organization and verify it appears in the dashboard.

No database migration is required for this frontend/serializer-only change.

## API endpoints used
- `POST /api/v1/auth/signup/`
- `POST /api/v1/auth/token/`
- `GET /api/v1/auth/me/`
- `GET /api/v1/organizations/mine/`
- `POST /api/v1/organizations/`

## Known limitations / next engineering work
- This is a local development UI. Tokens are kept in sessionStorage; production should use secure, HttpOnly cookie authentication and CSRF protections.
- Refresh token is stored but automatic refresh/retry is not yet implemented.
- No organization switcher or organization-specific workspace navigation yet.
- Tenant-isolation enforcement, RBAC permission matrix, invitation workflow, email verification, and tests are next.
