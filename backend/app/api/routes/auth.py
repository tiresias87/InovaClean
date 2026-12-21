import hashlib
import logging
import secrets
import time
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.core.deps import get_current_user
from app.core.security import create_access_token, get_password_hash, spend_password_check_time, verify_password
from app.models.password_reset import PasswordResetToken
from app.models.user import User
from app.schemas.auth import ChangePasswordRequest, ForgotPasswordRequest, LoginRequest, ResetPasswordRequest, Token
from app.services.activity_service import log_activity
from app.services.email_service import build_password_reset_email, send_email
from app.schemas.user import UserRead

router = APIRouter(prefix="/auth", tags=["Autentificare"])

MAX_FAILED_LOGINS = 5
LOCK_MINUTES = 15
RESET_LINK_MINUTES = 60
MAX_RESET_EMAILS_PER_HOUR = 3
# Raspunsul la "Am uitat parola" dureaza cel putin atat, ca sa nu se poata afla dupa timp daca un e-mail are cont.
FORGOT_MIN_SECONDS = 2.0
logger = logging.getLogger(__name__)


def utc_now() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


@router.post("/login", response_model=Token)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email, User.is_active.is_(True)).first()
    if not user:
        spend_password_check_time(payload.password)
        raise HTTPException(status_code=401, detail="Email sau parola incorecta")
    now = utc_now()
    if user.locked_until and user.locked_until > now:
        minutes = max(1, round((user.locked_until - now).total_seconds() / 60))
        log_activity(db, user, "login_blocked", "user", user.id, "Autentificare refuzată: cont blocat temporar")
        db.commit()
        raise HTTPException(status_code=429, detail=f"Prea multe încercări greșite. Contul este blocat temporar; încearcă din nou peste {minutes} min.")
    if not verify_password(payload.password, user.hashed_password):
        user.failed_login_count = (user.failed_login_count or 0) + 1
        log_activity(db, user, "login_failed", "user", user.id, "Parolă greșită la autentificare")
        if user.failed_login_count >= MAX_FAILED_LOGINS:
            user.failed_login_count = 0
            user.locked_until = now + timedelta(minutes=LOCK_MINUTES)
            log_activity(db, user, "login_locked", "user", user.id, f"Cont blocat {LOCK_MINUTES} minute după {MAX_FAILED_LOGINS} parole greșite")
        db.commit()
        raise HTTPException(status_code=401, detail="Email sau parola incorecta")
    user.failed_login_count = 0
    user.locked_until = None
    log_activity(db, user, "login", "user", user.id, "Autentificare reușită")
    db.commit()
    token = create_access_token(db, user.id, user.token_version)
    return Token(access_token=token, user=user)


@router.get("/me", response_model=UserRead)
def me(current_user: User = Depends(get_current_user)):
    return current_user


def token_fingerprint(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def public_base_url(request: Request) -> str:
    if settings.app_url:
        return settings.app_url.rstrip("/")
    host = request.headers.get("x-forwarded-host") or request.headers.get("host") or request.url.netloc
    proto = request.headers.get("x-forwarded-proto") or request.url.scheme
    return f"{proto}://{host}"


@router.post("/forgot-password")
def forgot_password(payload: ForgotPasswordRequest, request: Request, db: Session = Depends(get_db)):
    """Trimite pe e-mail un link de resetare. Raspunsul e acelasi indiferent daca adresa are cont sau nu."""
    started = time.monotonic()
    email = payload.email.strip().lower()
    user = db.query(User).filter(func.lower(User.email) == email, User.is_active.is_(True)).first()
    if user:
        now = utc_now()
        recent = db.query(PasswordResetToken).filter(
            PasswordResetToken.user_id == user.id, PasswordResetToken.created_at > now - timedelta(hours=1)
        ).count()
        if recent < MAX_RESET_EMAILS_PER_HOUR:
            # Un singur link valabil odata: cele vechi nefolosite se anuleaza.
            db.query(PasswordResetToken).filter(
                PasswordResetToken.user_id == user.id, PasswordResetToken.used_at.is_(None)
            ).update({PasswordResetToken.used_at: now}, synchronize_session=False)
            token = secrets.token_urlsafe(32)
            db.add(PasswordResetToken(
                user_id=user.id, token_hash=token_fingerprint(token), created_at=now,
                expires_at=now + timedelta(minutes=RESET_LINK_MINUTES),
            ))
            db.commit()
            link = f"{public_base_url(request)}/#/resetare-parola/{token}"
            if not send_email(build_password_reset_email(user.email, user.full_name, link, RESET_LINK_MINUTES)):
                logger.warning("Linkul de resetare pentru utilizatorul %s nu a putut fi trimis pe e-mail.", user.id)
        else:
            logger.warning("Prea multe cereri de resetare pentru utilizatorul %s in ultima ora.", user.id)
    elapsed = time.monotonic() - started
    if elapsed < FORGOT_MIN_SECONDS:
        time.sleep(FORGOT_MIN_SECONDS - elapsed)
    detail = "Dacă adresa aparține unui cont activ, vei primi în câteva minute un e-mail cu linkul de resetare. Verifică și folderul Spam."
    if not settings.email_configured:
        detail = "Trimiterea de e-mailuri nu este încă configurată în aplicație. Contactează administratorul."
    return {"detail": detail}


@router.post("/reset-password")
def reset_password(payload: ResetPasswordRequest, db: Session = Depends(get_db)):
    now = utc_now()
    row = db.query(PasswordResetToken).filter(PasswordResetToken.token_hash == token_fingerprint(payload.token)).first()
    invalid = HTTPException(status_code=400, detail="Linkul de resetare nu mai este valabil (a expirat sau a fost deja folosit). Cere unul nou.")
    if not row or row.used_at is not None or row.expires_at < now:
        raise invalid
    user = db.get(User, row.user_id)
    if not user or not user.is_active:
        raise invalid
    user.hashed_password = get_password_hash(payload.new_password)
    user.failed_login_count = 0
    user.locked_until = None
    user.token_version = (user.token_version or 0) + 1  # deconectează toate sesiunile vechi
    log_activity(db, user, "password_reset", "user", user.id, "Parolă resetată prin linkul din e-mail")
    db.query(PasswordResetToken).filter(
        PasswordResetToken.user_id == user.id, PasswordResetToken.used_at.is_(None)
    ).update({PasswordResetToken.used_at: now}, synchronize_session=False)
    db.commit()
    return {"detail": "Parola a fost schimbată. Te poți autentifica cu parola nouă."}


@router.post("/change-password")
def change_password(payload: ChangePasswordRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if not verify_password(payload.current_password, current_user.hashed_password):
        raise HTTPException(status_code=400, detail="Parola actuală nu este corectă.")
    if payload.current_password == payload.new_password:
        raise HTTPException(status_code=400, detail="Parola nouă trebuie să fie diferită de cea actuală.")
    current_user.hashed_password = get_password_hash(payload.new_password)
    # Celelalte dispozitive sunt deconectate; dispozitivul curent primește o sesiune nouă.
    current_user.token_version = (current_user.token_version or 0) + 1
    log_activity(db, current_user, "password_changed", "user", current_user.id, "Parolă schimbată din aplicație")
    db.commit()
    return {"detail": "Parola a fost schimbată. Celelalte dispozitive au fost deconectate.", "access_token": create_access_token(db, current_user.id, current_user.token_version)}


@router.post("/logout-all")
def logout_all(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Deconectează utilizatorul de pe toate dispozitivele (de exemplu, după pierderea telefonului)."""
    current_user.token_version = (current_user.token_version or 0) + 1
    log_activity(db, current_user, "logout_all", "user", current_user.id, "Deconectare de pe toate dispozitivele")
    db.commit()
    return {"detail": "Ai fost deconectat de pe toate dispozitivele."}
