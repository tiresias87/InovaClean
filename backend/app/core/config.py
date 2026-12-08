import hashlib
from functools import lru_cache

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "InovaClean"
    database_url: str = "postgresql+psycopg2://inovaclean:inovaclean_password@localhost:5432/inovaclean"
    jwt_secret_key: str = "change-this-secret"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 1440
    backend_cors_origins: str = "http://localhost:5173,http://localhost:3000"

    model_config = SettingsConfigDict(env_file=".env", case_sensitive=False, extra="ignore")

    @field_validator("database_url")
    @classmethod
    def use_psycopg2_driver(cls, value: str) -> str:
        # Neon/Vercel dau adrese "postgres://" sau "postgresql://"; SQLAlchemy are nevoie de driverul explicit.
        for prefix in ("postgres://", "postgresql://"):
            if value.startswith(prefix):
                return "postgresql+psycopg2://" + value[len(prefix):]
        return value

    @property
    def jwt_signing_key(self) -> str:
        """Cheia pentru tokenurile de logare.

        Daca JWT_SECRET_KEY nu e setat (ex. pe Vercel), o derivam din DATABASE_URL, care contine
        parola bazei de date si e deja secreta. Astfel nu ramane niciodata cheia publica implicita.
        """
        default_secret = type(self).model_fields["jwt_secret_key"].default
        default_url = type(self).model_fields["database_url"].default
        if self.jwt_secret_key != default_secret or self.database_url == default_url:
            return self.jwt_secret_key
        return hashlib.sha256(f"inovaclean-jwt|{self.database_url}".encode()).hexdigest()

    @property
    def cors_origins(self) -> list[str]:
        return [item.strip() for item in self.backend_cors_origins.split(",") if item.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
