from functools import lru_cache

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    project_name: str = "KLwin Backend"
    database_url: str = "sqlite:///./klwin.db"
    secret_key: str
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 24
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    @field_validator("secret_key")
    @classmethod
    def validate_secret_key(cls, value: str) -> str:
        key = value.strip()
        weak_values = {"change-me-in-env", "secret", "changeme"}
        if not key:
            raise ValueError("SECRET_KEY is required and cannot be empty")
        if len(key) < 32:
            raise ValueError("SECRET_KEY must be at least 32 characters long")
        if key.lower() in weak_values:
            raise ValueError("SECRET_KEY is too weak; use a strong random value")
        return key


@lru_cache
def get_settings() -> Settings:
    return Settings()
