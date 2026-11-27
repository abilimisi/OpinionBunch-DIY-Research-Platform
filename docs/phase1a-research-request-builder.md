# Phase 1A — Research Request Builder

## Features
- Client/internal organization-scoped research request creation and list.
- Brief fields: title, objective, methodology, target audience, geography, sample size, incidence, LOI, timeline, budget range, and additional requirements.
- Draft status only; feasibility, quotation, and submission workflow are future phases.
- Membership authorization and organization scoping on API.

## API
- `GET /api/v1/research-requests/?organization=<uuid>`
- `POST /api/v1/research-requests/`
- `GET /api/v1/research-requests/<uuid>/`

## Install
Copy backend/frontend from package into your existing project, retain `.env` and Docker volumes, then run `docker compose up --build`. Apply migrations with `docker compose exec backend python manage.py migrate`.

## Scope notes
No AI-generated brief, feasibility estimate, quote, or vendor matching is included in this first research builder. It captures structured client requirements for the next phase.
