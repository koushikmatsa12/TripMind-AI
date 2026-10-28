"""Ollama Open-Weight Model Inference Provider."""
import json
import logging
from typing import Any, Dict, Optional, Type, TypeVar
import httpx
from pydantic import BaseModel, ValidationError

from app.core.config import settings
from app.inference.base import InferenceProvider

logger = logging.getLogger("tripmind.inference.ollama")
T = TypeVar("T", bound=BaseModel)


class OllamaProvider(InferenceProvider):
    def __init__(
        self,
        base_url: Optional[str] = None,
        model: Optional[str] = None,
        timeout: float = 30.0
    ):
        self.base_url = (base_url or settings.OLLAMA_BASE_URL).rstrip("/")
        self.model = model or settings.OLLAMA_MODEL
        self.timeout = timeout

    async def generate_text(self, prompt: str, system_prompt: Optional[str] = None) -> str:
        url = f"{self.base_url}/api/generate"
        payload = {
            "model": self.model,
            "prompt": prompt,
            "stream": False,
            "options": {"temperature": 0.2, "num_ctx": 4096}
        }
        if system_prompt:
            payload["system"] = system_prompt

        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                resp = await client.post(url, json=payload)
                if resp.status_code == 200:
                    data = resp.json()
                    return data.get("response", "")
                raise RuntimeError(f"Ollama returned HTTP {resp.status_code}: {resp.text}")
        except Exception as exc:
            logger.error("Ollama inference error: %s", exc)
            raise

    async def generate_structured(
        self,
        prompt: str,
        response_model: Type[T],
        system_prompt: Optional[str] = None
    ) -> T:
        """Prompt Ollama with JSON format constraint and validate with Pydantic."""
        schema_json = json.dumps(response_model.model_json_schema())
        augmented_system = (
            f"{system_prompt or ''}\n\n"
            f"You must return ONLY a valid JSON object strictly complying with this JSON Schema:\n{schema_json}\n"
            f"Do not include any Markdown ticks or explanatory prose outside the JSON."
        ).strip()

        url = f"{self.base_url}/api/generate"
        payload = {
            "model": self.model,
            "prompt": prompt,
            "system": augmented_system,
            "format": "json",
            "stream": False,
            "options": {"temperature": 0.1, "num_ctx": 4096}
        }

        async with httpx.AsyncClient(timeout=self.timeout) as client:
            resp = await client.post(url, json=payload)
            if resp.status_code != 200:
                raise RuntimeError(f"Ollama returned HTTP {resp.status_code}: {resp.text}")
            raw_content = resp.json().get("response", "{}")

        # Parse and validate with Pydantic
        try:
            parsed = json.loads(raw_content)
            return response_model.model_validate(parsed)
        except (json.JSONDecodeError, ValidationError) as err:
            logger.warning("Ollama output validation failed: %s. Content: %s", err, raw_content[:200])
            raise

    async def health_check(self) -> Dict[str, Any]:
        """Verify Ollama server and check if specified model is pulled."""
        url = f"{self.base_url}/api/tags"
        try:
            async with httpx.AsyncClient(timeout=3.0) as client:
                resp = await client.get(url)
                if resp.status_code == 200:
                    models = [m.get("name") for m in resp.json().get("models", [])]
                    has_model = any(self.model in m for m in models)
                    return {
                        "provider": "ollama",
                        "status": "available",
                        "endpoint": self.base_url,
                        "configured_model": self.model,
                        "model_ready": has_model,
                        "available_models": models
                    }
        except Exception as exc:
            pass

        return {
            "provider": "ollama",
            "status": "unavailable",
            "endpoint": self.base_url,
            "configured_model": self.model,
            "model_ready": False,
            "error": "Ollama service unreachable on host"
        }

