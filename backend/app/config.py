from typing import Literal

from pydantic_settings import BaseSettings, SettingsConfigDict


def usable_api_key(key: str | None) -> str | None:
    """Ignore empty or .env.example placeholder values."""
    if not key:
        return None
    k = key.strip()
    if len(k) < 20 or "..." in k:
        return None
    return k


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    llm_provider: Literal["auto", "openai", "anthropic"] = "auto"
    openai_api_key: str | None = None
    openai_model: str = "gpt-4o-mini"
    anthropic_api_key: str | None = None
    anthropic_model: str = "claude-sonnet-4-6"
    max_source_chars: int = 24_000

    @property
    def openai_key(self) -> str | None:
        return usable_api_key(self.openai_api_key)

    @property
    def anthropic_key(self) -> str | None:
        return usable_api_key(self.anthropic_api_key)

    @property
    def anthropic_model_id(self) -> str:
        # ponytail: remap retired example IDs so old .env files still work
        aliases = {"claude-sonnet-4-20250514": "claude-sonnet-4-6"}
        return aliases.get(self.anthropic_model, self.anthropic_model)

    def resolved_provider(self) -> Literal["openai", "anthropic"] | None:
        if self.llm_provider == "openai":
            return "openai" if self.openai_key else None
        if self.llm_provider == "anthropic":
            return "anthropic" if self.anthropic_key else None
        if self.openai_key:
            return "openai"
        if self.anthropic_key:
            return "anthropic"
        return None


settings = Settings()
