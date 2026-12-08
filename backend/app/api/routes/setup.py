"""Configurare initiala: creeaza tabelele si primul cont de administrator.

Functioneaza doar cat timp nu exista niciun utilizator. Dupa primul cont, POST /setup raspunde 409.
"""
from pathlib import Path

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import func, inspect, select
from sqlalchemy.exc import SQLAlchemyError

from app.core.database import Base, SessionLocal, engine
from app.core.security import get_password_hash
from app.models import PricingSettings, User

router = APIRouter(prefix="/setup", tags=["Configurare initiala"])

BACKEND_DIR = Path(__file__).resolve().parents[3]


class SetupRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=160)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


def _user_count() -> int | None:
    """None = tabela users nu exista inca."""
    with engine.connect() as connection:
        if "users" not in inspect(connection).get_table_names():
            return None
        return connection.execute(select(func.count()).select_from(User)).scalar_one()


def _create_schema() -> str:
    try:
        from alembic import command
        from alembic.config import Config

        config = Config(str(BACKEND_DIR / "alembic.ini"))
        config.set_main_option("script_location", str(BACKEND_DIR / "alembic"))
        command.upgrade(config, "head")
        return "alembic"
    except (ImportError, FileNotFoundError, OSError):
        Base.metadata.create_all(engine)
        return "create_all"


@router.get("/status")
def setup_status():
    try:
        count = _user_count()
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Baza de date nu este disponibila.")
    return {"needs_setup": not count}


@router.post("", status_code=201)
def run_setup(payload: SetupRequest):
    try:
        if _user_count():
            raise HTTPException(status_code=409, detail="Aplicatia este deja configurata.")
        method = _create_schema()
        with SessionLocal() as db:
            if db.query(User).count():
                raise HTTPException(status_code=409, detail="Aplicatia este deja configurata.")
            db.add(User(full_name=payload.full_name.strip(), email=payload.email.lower(), hashed_password=get_password_hash(payload.password), role="admin", is_active=True))
            if not db.query(PricingSettings).first():
                db.add(PricingSettings())
            db.commit()
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Baza de date nu este disponibila.")
    return {"status": "ok", "schema": method}
