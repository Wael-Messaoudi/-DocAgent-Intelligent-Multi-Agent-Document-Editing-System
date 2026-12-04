"""Point d'accès unique au LLM. Change de fournisseur via LLM_PROVIDER dans .env."""
import json
import re
from functools import lru_cache
from typing import Type, TypeVar

from pydantic import BaseModel, ValidationError

from app.config import get_settings
from app.utils.logger import get_logger

logger = get_logger("llm")
T = TypeVar("T", bound=BaseModel)


class LLMError(RuntimeError):
    pass


@lru_cache
def _gemini_client():
    from google import genai

    return genai.Client(api_key=get_settings().gemini_api_key)


@lru_cache
def _openai_client():
    from openai import OpenAI

    s = get_settings()
    return OpenAI(api_key=s.openai_api_key or "none", base_url=s.openai_base_url)


def complete(system: str, user: str, json_mode: bool = False) -> str:
    s = get_settings()
    try:
        if s.llm_provider == "gemini":
            from google.genai import types

            config = types.GenerateContentConfig(
                system_instruction=system,
                temperature=s.llm_temperature,
                response_mime_type="application/json" if json_mode else "text/plain",
            )
            resp = _gemini_client().models.generate_content(
                model=s.llm_model, contents=user, config=config
            )
            return resp.text or ""

        if s.llm_provider == "openai":
            kwargs = {}
            if json_mode:
                kwargs["response_format"] = {"type": "json_object"}
            resp = _openai_client().chat.completions.create(
                model=s.llm_model,
                temperature=s.llm_temperature,
                messages=[
                    {"role": "system", "content": system},
                    {"role": "user", "content": user},
                ],
                **kwargs,
            )
            return resp.choices[0].message.content or ""
    except Exception as exc:  # erreurs réseau, quota, clé invalide...
        logger.exception("Erreur d'appel LLM")
        raise LLMError(f"Appel LLM impossible : {exc}") from exc

    raise LLMError(f"Fournisseur inconnu : {s.llm_provider}")


def _extract_json(raw: str) -> dict:
    raw = re.sub(r"^```(?:json)?|```$", "", raw.strip(), flags=re.MULTILINE).strip()
    start, end = raw.find("{"), raw.rfind("}")
    if start == -1 or end == -1:
        raise ValueError("Aucun objet JSON dans la réponse")
    return json.loads(raw[start : end + 1])


def complete_json(system: str, user: str, model_cls: Type[T], retries: int = 1) -> T:
    """Appelle le LLM et valide la sortie avec un modèle Pydantic (avec 1 relance)."""
    schema = json.dumps(model_cls.model_json_schema(), ensure_ascii=False)
    full_system = (
        f"{system}\n\nRéponds UNIQUEMENT par un objet JSON valide, sans texte autour, "
        f"conforme à ce schéma JSON :\n{schema}"
    )
    prompt, last_error = user, None
    for _ in range(retries + 1):
        raw = complete(full_system, prompt, json_mode=True)
        try:
            return model_cls.model_validate(_extract_json(raw))
        except (ValueError, ValidationError) as exc:
            last_error = exc
            logger.warning("Sortie JSON invalide, nouvelle tentative : %s", exc)
            prompt = f"{user}\n\nTa réponse précédente était invalide ({exc}). Corrige-la."
    raise LLMError(f"Sortie LLM non conforme : {last_error}")
