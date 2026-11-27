# Phase 0G — Registration, Invitation Acceptance, and Email Delivery

## User journey

1. Organization owner/admin sends an invitation from the Team page.
2. Backend creates a one-time random token and stores only its SHA-256 hash.
3. Email contains a link to `/accept-invitation?token=...`.
4. Invitee chooses **Create account** or **Sign in** on the frontend.
5. New user registers and then signs in; existing user signs in.
6. Frontend submits the invitation token while authenticated.
7. Backend verifies token, expiry, pending status, and exact invited email before activating membership.
8. User lands in their dashboard and can access the invited organization with the invitation role.

## Local development email

The default `EMAIL_BACKEND` is Django's console backend. It prints the email (including the invitation URL) to backend logs and does not deliver to an inbox.

## Real delivery with Resend SMTP

1. Create a Resend account and verify a domain you own in Resend.
2. Add the DNS records Resend gives you at your domain registrar/DNS host and wait for verification.
3. In Resend, create an SMTP credential (not an API key unless the provider explicitly identifies it as an SMTP credential).
4. Edit the project root `.env` file. Keep secrets out of source control.
5. Set the SMTP values below (replace the sender domain with your verified domain):

```env
EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend
EMAIL_HOST=smtp.resend.com
EMAIL_PORT=587
EMAIL_HOST_USER=resend
EMAIL_HOST_PASSWORD=YOUR_RESEND_SMTP_CREDENTIAL
EMAIL_USE_TLS=true
EMAIL_USE_SSL=false
DEFAULT_FROM_EMAIL=Opinion Bunch <notifications@YOUR_VERIFIED_DOMAIN>
FRONTEND_URL=http://localhost:5173
```

6. Restart the stack: `docker compose up --build`.
7. Invite an address you control from the Team page. The email should arrive in the inbox; also check spam.

Never paste SMTP credentials or API keys into chat, screenshots, source files, or Git.

## Password/account notes

- Registration creates a Django user and then frontend signs in.
- Signup asks for a confirmation password in the frontend; Django remains authoritative for password validation.
- Invitation acceptance requires the authenticated account email to match the invited email.
- The current implementation does not include email-verification or password-reset workflows yet; those are separate next features and should not be represented as enabled.

## Troubleshooting

- Console backend: `docker compose logs backend` shows the invitation email and link.
- SMTP: verify domain DNS, sender address, SMTP credential, port 587/TLS, and provider delivery logs.
- Invite link: ensure `FRONTEND_URL` matches the URL the invitee can reach. `localhost` only works on the machine running the application.
