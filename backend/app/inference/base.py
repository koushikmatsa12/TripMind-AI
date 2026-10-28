"""Inference Provider Base Interface."""
from abc import ABC, abstractmethod
from typing import Any, Dict, Optional, Type, TypeVar
from pydantic import BaseModel

T = TypeVar("T", bound=BaseModel)


class InferenceProvider(ABC):
    @abstractmethod
    async def generate_text(self, prompt: str, system_prompt: Optional[str] = None) -> str:
        """Generate raw text response."""
        pass

    @abstractmethod
    async def generate_structured(
        self,
        prompt: str,
        response_model: Type[T],
        system_prompt: Optional[str] = None
    ) -> T:
        """Generate and validate a structured response using Pydantic model."""
        pass

    @abstractmethod
    async def health_check(self) -> Dict[str, Any]:
        """Check availability and latency of the inference engine."""
        pass

