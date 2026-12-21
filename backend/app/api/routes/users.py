from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import require_roles
from app.core.security import get_password_hash
from app.models.user import User
from app.schemas.user import UserCreate, UserRead, UserUpdate

router = APIRouter(prefix="/users", tags=["Utilizatori"])


@router.get("", response_model=list[UserRead])
def list_users(db: Session = Depends(get_db), _: User = Depends(require_roles("admin", "manager"))):
    return db.query(User).order_by(User.full_name).all()


@router.post("", response_model=UserRead)
# Doar administratorul creeaza si modifica utilizatori (un manager nu-si poate da singur drepturi de administrator).
def create_user(payload: UserCreate, db: Session = Depends(get_db), _: User = Depends(require_roles("admin"))):
    if db.query(User).filter(User.email == payload.email).first():
        raise HTTPException(status_code=400, detail="Email deja folosit")
    user = User(**payload.model_dump(exclude={"password"}), hashed_password=get_password_hash(payload.password))
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@router.put("/{user_id}", response_model=UserRead)
def update_user(user_id: int, payload: UserUpdate, db: Session = Depends(get_db), current: User = Depends(require_roles("admin"))):
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="Utilizator negasit")
    data = payload.model_dump(exclude_unset=True)
    if user.id == current.id and (data.get("role", "admin") != "admin" or data.get("is_active") is False):
        raise HTTPException(status_code=400, detail="Nu îți poți scoate singur rolul de administrator și nici nu îți poți dezactiva propriul cont.")
    for field in ("full_name", "email", "role", "is_active"):
        if field in data and data[field] is None:
            data.pop(field)
    if "email" in data and db.query(User).filter(User.email == data["email"], User.id != user.id).first():
        raise HTTPException(status_code=400, detail="Email deja folosit")
    password = data.pop("password", None)
    sessions_reset = (
        bool(password)
        or ("role" in data and data["role"] != user.role)
        or ("email" in data and data["email"] != user.email)
        or data.get("is_active") is False
    )
    for key, value in data.items():
        setattr(user, key, value)
    if password:
        user.hashed_password = get_password_hash(password)
    if sessions_reset:
        # Utilizatorul e deconectat de pe toate dispozitivele.
        user.token_version = (user.token_version or 0) + 1
    db.commit()
    db.refresh(user)
    return user
