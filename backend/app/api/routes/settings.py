from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import require_roles
from app.models.settings import PricingSettings
from app.models.user import User
from app.schemas.settings import PricingSettingsRead, PricingSettingsUpdate

router = APIRouter(prefix="/settings", tags=["Setari"])


def get_or_create(db: Session) -> PricingSettings:
    settings = db.query(PricingSettings).first()
    if not settings:
        settings = PricingSettings()
        db.add(settings)
        db.commit()
        db.refresh(settings)
    return settings


@router.get("/pricing", response_model=PricingSettingsRead)
def get_pricing_settings(db: Session = Depends(get_db), _: User = Depends(require_roles("admin"))):
    return get_or_create(db)


@router.put("/pricing", response_model=PricingSettingsRead)
def update_pricing_settings(payload: PricingSettingsUpdate, db: Session = Depends(get_db), _: User = Depends(require_roles("admin"))):
    settings = get_or_create(db)
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(settings, key, value)
    db.commit()
    db.refresh(settings)
    return settings
