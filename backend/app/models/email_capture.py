"""Data model for an email capture."""

from datetime import datetime

from sqlalchemy import DateTime, String
from sqlalchemy.orm import Mapped, mapped_column

from app.models.core import Base


class EmailCapture(Base):
    """Represents a captured email."""

    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.now)
    email: Mapped[str] = mapped_column(String(254), unique=True)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.now)

    def __repr__(self) -> str:
        return self._repr(id=self.id, email=self.email)
