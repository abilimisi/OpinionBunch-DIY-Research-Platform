# Opinion Bunch Marketplace — Phase 0G Registration & Invitation Onboarding

This package continues the working Phase 0G source. It includes frontend registration/sign-in with invitation-token acceptance and formatted HTML + plain-text invitation emails. SMTP settings are already wired through Docker Compose and Django settings.


## Install without losing your existing database

1. Back up your current project directory.
2. Extract this package separately.
3. Copy the package's `backend`, `frontend`, `docs`, and `docker-compose.yml` into your existing project, replacing code files. Keep your existing root `.env` and do **not** remove Docker volumes.
4. If you have not created `.env`, copy `.env.example` to `.env`.
5. Run from your project directory:

   ```powershell
   docker compose up --build
   ```

6. Open `http://localhost:5173`.

## Invitation flow

- Owner/admin invites from Organization Team.
- Invite email links to `/accept-invitation?token=...`.
- Invitee creates account or signs in using the invited email.
- Frontend automatically accepts the invitation after successful authentication.
- User is redirected into the dashboard with the membership established.

## Email delivery

By default, local development uses Django's console email backend. Email is logged in the backend container and is not delivered to a mailbox. To deliver real email, configure a verified sending domain and SMTP credential. See `docs/phase0g-complete-registration-email.md`.

## Scope / honest status

Included: signup, confirmation-password check, login, invitation link routing, automatic acceptance, secure token verification, HTML/plain-text invitation email, SMTP configuration.

Not yet included: email verification, forgot/reset password, provider delivery webhooks, and invitation token validation page before authentication. Those should be implemented before production deployment.
