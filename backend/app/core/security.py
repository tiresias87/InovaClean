import secrets
from datetime import datetime, timedelta, timezone
from typing import Any

from jose import JWTError, jwt
from passlib.context import CryptContext
from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.app_secret import AppSecret

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
_signing_key: str | None = None
_dummy_hash: str | None = None


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)


def spend_password_check_time(password: str) -> None:
    """Verifica parola fata de o parola falsa, ca un email inexistent sa raspunda la fel de repede ca unul real."""
    global _dummy_hash
    if _dummy_hash is None:
        _dummy_hash = pwd_context.hash(secrets.token_urlsafe(16))
    pwd_context.verify(password, _dummy_hash)


def signing_key(db: Session) -> str:
    """Cheia care semneaza sesiunile.

    Daca JWT_SECRET_KEY e setat in mediu, se foloseste acela. Altfel aplicatia genereaza o singura data
    o cheie aleatorie si o pastreaza in baza de date (tabela app_secrets), separat de adresa bazei de date.
    """
    global _signing_key
    if settings.has_custom_jwt_secret:
        return settings.jwt_secret_key
    if _signing_key:
        return _signing_key
    bind = db.get_bind()
    AppSecret.__table__.create(bind=bind, checkfirst=True)
    if bind.dialect.name == "postgresql":
        statement = pg_insert(AppSecret).values(name="jwt", value=secrets.token_urlsafe(48)).on_conflict_do_nothing(index_elements=["name"])
        db.execute(statement)
    elif db.get(AppSecret, "jwt") is None:
        db.add(AppSecret(name="jwt", value=secrets.token_urlsafe(48)))
    db.commit()
    _signing_key = db.execute(select(AppSecret.value).where(AppSecret.name == "jwt")).scalar_one()
    return _signing_key


def create_access_token(db: Session, user_id: int, token_version: int, expires_delta: timedelta | None = None) -> str:
    """Sesiunea conține ID-ul utilizatorului și versiunea sesiunilor lui (vezi User.token_version)."""
    expire = datetime.now(timezone.utc) + (expires_delta or timedelta(minutes=settings.access_token_expire_minutes))
    payload: dict[str, Any] = {"sub": str(user_id), "ver": token_version, "exp": expire}
    return jwt.encode(payload, signing_key(db), algorithm=settings.jwt_algorithm)


def decode_access_token(db: Session, token: str) -> dict[str, Any] | None:
    try:
        return jwt.decode(token, signing_key(db), algorithms=[settings.jwt_algorithm])
    except JWTError:
        return None
