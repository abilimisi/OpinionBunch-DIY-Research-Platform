
"""Configurable chat provider using Groq's official SDK."""

import os

from groq import Groq
from groq import APIError



class AIProviderError(Exception):
    """Raised when the configured AI provider cannot return a valid response."""


def chat_completion(messages, *, temperature=0.2, timeout=60):
    api_key = os.getenv("AI_API_KEY", "").strip()

    base_url = os.getenv(
        "AI_BASE_URL",
        "https://api.groq.com/openai/v1",
    ).strip().rstrip("/")

    model = os.getenv(
        "AI_MODEL",
        "openai/gpt-oss-120b",
    ).strip()

    if not api_key:
        raise AIProviderError(
            "AI is not configured. Set AI_API_KEY in the backend environment."
        )

    try:
        client = Groq(
            api_key=api_key,
            base_url=base_url,
            timeout=timeout,
            max_retries=0,
        )

        response = client.chat.completions.create(
            model=model,
            messages=messages,
            temperature=temperature,
        )

        content = response.choices[0].message.content

        if isinstance(content, list):
            content = "".join(
                block.get("text", "")
                for block in content
                if isinstance(block, dict)
            )

        if not isinstance(content, str) or not content.strip():
            raise AIProviderError(
                "AI provider returned an empty response."
            )

        return content

    except AIProviderError:
        raise

    except APIError as exc:
        status_code = getattr(exc, "status_code", None)

        response_body = getattr(exc, "response", None)

        if response_body is not None:
            try:
                details = response_body.text[:500]
            except Exception:
                details = str(exc)
        else:
            details = str(exc)

        provider_name = os.getenv("AI_PROVIDER_NAME", "Groq")

        if status_code:
            raise AIProviderError(
                f"{provider_name} API returned HTTP "
                f"{status_code}: {details}"
            ) from exc

        raise AIProviderError(
            f"Unable to communicate with {provider_name}: {details}"
        ) from exc

    except Exception as exc:
        raise AIProviderError(
            f"Unexpected AI provider error: {type(exc).__name__}: {exc}"
        ) from exc
