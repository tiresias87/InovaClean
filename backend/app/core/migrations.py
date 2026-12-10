"""Actualizarea automata a bazei de date la pornirea aplicatiei.

La prima cerere a fiecarei instante verificam daca baza e la ultima versiune (alembic). Daca nu, aplicam
actualizarile o singura data, sub un lacat Postgres, ca doua instante pornite simultan sa nu migreze de doua ori.
Actualizarile doar adauga tabele/coloane; nu sterg date.
"""
import logging
import threading
from pathlib import Path

from sqlalchemy import inspect, text

from app.core.database import engine

logger = logging.getLogger(__name__)
BACKEND_DIR = Path(__file__).resolve().parents[2]
MIGRATION_LOCK_ID = 73192001
_checked = False
_lock = threading.Lock()
last_error: str | None = None


def _alembic_config():
    from alembic.config import Config

    config = Config(str(BACKEND_DIR / "alembic.ini"))
    config.set_main_option("script_location", str(BACKEND_DIR / "alembic"))
    return config


def _current_revision(connection) -> str | None:
    tables = inspect(connection).get_table_names()
    if "alembic_version" not in tables:
        return None
    return connection.execute(text("SELECT version_num FROM alembic_version")).scalar()


def ensure_schema() -> None:
    global _checked, last_error
    if _checked:
        return
    with _lock:
        if _checked:
            return
        _checked = True
        try:
            from alembic import command
            from alembic.script import ScriptDirectory

            config = _alembic_config()
            head = ScriptDirectory.from_config(config).get_current_head()
            with engine.connect() as connection:
                current = _current_revision(connection)
            # Baza noua (fara versiune) se configureaza prin pagina de configurare initiala.
            if current is None or current == head:
                return
            with engine.connect() as connection:
                is_postgres = connection.dialect.name == "postgresql"
                if is_postgres:
                    connection.execute(text("SELECT pg_advisory_lock(:id)"), {"id": MIGRATION_LOCK_ID})
                try:
                    if _current_revision(connection) != head:
                        logger.info("Actualizez baza de date de la %s la %s", current, head)
                        command.upgrade(config, "head")
                finally:
                    if is_postgres:
                        connection.execute(text("SELECT pg_advisory_unlock(:id)"), {"id": MIGRATION_LOCK_ID})
                        connection.commit()
        except Exception as error:  # aplicatia merge mai departe; eroarea apare in /api/health/db
            last_error = f"{type(error).__name__}: {error}"[:300]
            logger.exception("Actualizarea automata a bazei de date a esuat")
