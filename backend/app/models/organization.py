"""Data model for an organization."""

from typing import TYPE_CHECKING

from sqlalchemy import Boolean, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.models.core import Base, db

if TYPE_CHECKING:
    from app.models.project import Project


class Organization(Base):
    """Represents an organization using Forage."""

    cortico_id: Mapped[int | None] = mapped_column(Integer)
    description: Mapped[str | None] = mapped_column(String(200))
    name: Mapped[str] = mapped_column(String(90), unique=True)
    forage_access: Mapped[bool] = mapped_column(Boolean, default=False)

    # Relationships
    projects: Mapped[list["Project"]] = db.relationship()  # type: ignore[assignment]

    def __repr__(self) -> str:
        return self._repr(id=self.id, name=self.name, forage_access=self.forage_access)
