from pathlib import Path
from typing import Type, TypeVar

from pydantic import BaseModel

from app.services import llm_client

PROMPTS_DIR = Path(__file__).resolve().parent.parent / "prompts"
T = TypeVar("T", bound=BaseModel)


class BaseAgent:
    name = "base"
    prompt_file = ""

    def __init__(self) -> None:
        self.system_prompt = (PROMPTS_DIR / self.prompt_file).read_text(encoding="utf-8")

    def ask(self, user: str, model_cls: Type[T]) -> T:
        return llm_client.complete_json(self.system_prompt, user, model_cls)

    @staticmethod
    def wrap(text: str) -> str:
        return f"DOCUMENT :\n<<<\n{text}\n>>>"
