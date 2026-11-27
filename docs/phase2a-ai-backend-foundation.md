# Phase 2A — AI Research Brief Assistant Backend Foundation

## Implemented
- Provider abstraction using a standard OpenAI-compatible Chat Completions API and Python stdlib HTTP.
- Environment-based provider configuration: `AI_API_KEY`, `AI_BASE_URL`, `AI_MODEL`.
- Persistent assistant sessions with organization/user ownership, conversation history, extracted brief, missing fields, questions, and review readiness.
- Authenticated endpoints:
  - `POST /api/v1/research/assistant/start/`
  - `POST /api/v1/research/assistant/message/`
  - `POST /api/v1/research/assistant/generate-brief/`
- Organization membership and organization-type authorization checks.
- Structured AI response normalization and missing/required-field guidance.
- Existing ResearchRequest APIs are not changed; assistant output is not automatically submitted as a ResearchRequest.

## Environment setup
Copy `backend/.env.example` values into your backend `.env` and set a valid API key. Compatible providers can be used by changing `AI_BASE_URL` and `AI_MODEL`.

## Migration
Run from the backend directory:

```bash
python manage.py migrate
```

## Endpoint examples
Start with an initial research description:

```json
{
  "organization": "<organization UUID>",
  "message": "We want to study EV adoption among premium car owners in Bangalore and Chennai. We need 500 respondents aged 25-45."
}
```

Continue a session:

```json
{
  "session_id": "<assistant session UUID>",
  "message": "Include both current owners and people planning to buy within 12 months."
}
```

Generate/consolidate a review brief:

```json
{
  "session_id": "<assistant session UUID>"
}
```

## Response shape
- `assistant_message`
- `extracted_fields`
- `missing_fields`
- `clarification_questions`
- `ready_for_review`
- `session_id`

## Notes
- AI provider is not called when starting an empty session.
- Provider errors return HTTP 503 with a user-safe error message.
- AI-generated fields must be reviewed by the client before they are submitted through the existing Research Request API.
- Feasibility, pricing, vendor availability, and completion guarantees are intentionally out of scope for Phase 2A.
