from functools import lru_cache

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "InovaClean"
    database_url: str = "postgresql+psycopg2://inovaclean:inovaclean_password@localhost:5432/inovaclean"
    jwt_secret_key: str = "change-this-secret"
    jwt_algorithm: str = "HS256"
    # Sesiune de 12 ore; dupa aceea se cere din nou parola.
    access_token_expire_minutes: int = 720
    backend_cors_origins: str = "http://localhost:5173,http://localhost:3000"
    # Trimiterea e-mailurilor (resetare parola). Se seteaza in Vercel -> Environment Variables.
    # Merge cu orice server SMTP: casuta de e-mail a firmei, Gmail (parola de aplicatie) sau Resend.
    smtp_host: str = ""
    smtp_port: int = 465
    smtp_user: str = ""
    smtp_password: str = ""
    mail_from: str = ""
    # Adresa publica a aplicatiei, folosita in linkurile din e-mail (ex. https://panou.innovaclean.ro).
    # Daca lipseste, se foloseste adresa pe care s-a facut cererea.
    app_url: str = ""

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
    def has_custom_jwt_secret(self) -> bool:
        """Adevarat daca JWT_SECRET_KEY a fost setat explicit; altfel aplicatia isi genereaza singura cheia."""
        return self.jwt_secret_key != type(self).model_fields["jwt_secret_key"].default

    @property
    def email_configured(self) -> bool:
        return bool(self.smtp_host and self.smtp_user and self.smtp_password)

    @property
    def cors_origins(self) -> list[str]:
        return [item.strip() for item in self.backend_cors_origins.split(",") if item.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
