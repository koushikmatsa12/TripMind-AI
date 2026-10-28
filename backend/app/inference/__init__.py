"""Inference provider factory."""
from app.core.config import settings
from app.inference.base import InferenceProvider
from app.inference.ollama_provider import OllamaProvider
from app.inference.openai_provider import OpenAIProvider


def get_inference_provider() -> InferenceProvider:
    """Return the configured inference provider instance."""
    provider_name = settings.AI_INFERENCE_PROVIDER.lower().strip()
    if provider_name == "openai":
        return OpenAIProvider()
    return OllamaProvider()

