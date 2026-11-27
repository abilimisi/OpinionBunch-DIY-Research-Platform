# Phase 2A — Grok API Integration

## 1. Create an xAI API key

1. Visit https://console.x.ai/
2. Sign in/create an account.
3. Open API Keys and create a key.
4. Keep the key private; do not commit it or share screenshots containing it.

## 2. Configure project environment

In the project root (the same folder as docker-compose.yml), create `.env` and add:

```env
AI_API_KEY=YOUR_XAI_API_KEY
AI_BASE_URL=https://api.x.ai/v1
AI_MODEL=grok-4.6
```

The updated docker-compose.yml passes these variables into the backend container.

## 3. Rebuild/restart backend

From project root:

```bash
docker compose down
docker compose up --build
```

In a second terminal, apply migrations:

```bash
docker compose exec backend python manage.py migrate
```

## 4. Verify configuration in the container (does not print API key)

```bash
docker compose exec backend sh -c 'test -n "$AI_API_KEY" && echo "AI_API_KEY is set" || echo "AI_API_KEY is missing"; echo "$AI_BASE_URL"; echo "$AI_MODEL"'
```

Expected: key is set, base URL is `https://api.x.ai/v1`, model is `grok-4.6`.

## 5. Test assistant in Swagger

Open http://localhost:8000/api/docs/ and use the existing JWT authorization flow.
Then test these endpoints:

- POST `/api/v1/research/assistant/start/` — start session (organization UUID required).
- POST `/api/v1/research/assistant/message/` — send requirement with session UUID.
- POST `/api/v1/research/assistant/generate-brief/` — generate consolidated brief.

Example first message:

```text
I want to conduct market research on electric vehicle adoption in Bengaluru and Chennai.
The audience is people aged 25–45, including existing EV owners and people planning to
buy an EV within the next two years. I need 500 respondents and want to understand
purchase motivations, concerns, price sensitivity, and brand preferences.
```

## Notes

- This integration uses xAI's OpenAI-compatible Chat Completions endpoint at `/chat/completions`, keeping the Phase 2A orchestration code intact.
- The configured model is `grok-4.6`; confirm model access in your xAI Console before testing.
- Current xAI documentation recommends its Responses API for newer reasoning models; if we later move to Grok models that require or benefit from Responses API, we should update the provider adapter and persistence of response items rather than changing the research assistant business logic.
- API calls are usage-billed according to xAI account/model pricing.
