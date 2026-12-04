from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    llm_provider: str = "gemini"  # gemini | openai (compatible OpenAI / Mistral / Ollama)
    llm_model: str = "gemini-3.5-flash-lite"
    llm_temperature: float = 0.2

    gemini_api_key: str = ""
    openai_api_key: str = ""
    openai_base_url: str = "https://api.openai.com/v1"

    cors_origins: str = "http://localhost:5173"
    max_upload_mb: int = 10
    max_chars: int = 60000
    session_ttl_minutes: int = 60
    use_chromadb: bool = False

    @property
    def cors_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
