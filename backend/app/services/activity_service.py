from sqlalchemy.orm import Session

from app.models.activity import ActivityLog
from app.models.user import User


def log_activity(db: Session, user: User | None, action_type: str, entity_type: str, entity_id: int | None, description: str) -> None:
    db.add(ActivityLog(user_id=user.id if user else None, action_type=action_type, entity_type=entity_type, entity_id=entity_id, description=description))

