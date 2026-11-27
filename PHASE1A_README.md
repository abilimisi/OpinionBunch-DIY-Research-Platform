# Phase 1A Research Request Builder

This package is based on Phase 0H. It adds a research-request data model/API and frontend brief capture form.

Install safely: back up project; copy backend and frontend folders over the existing project; keep `.env` and database volumes; run `docker compose up --build`; then `docker compose exec backend python manage.py migrate`.

API and feature notes: docs/phase1a-research-request-builder.md.

This is a development package. Python syntax was checked, but a full Django migration/runtime and frontend npm build are not verified in this environment.
