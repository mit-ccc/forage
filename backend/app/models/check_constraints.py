"""Check constraints for data models."""

from typing import Any

from sqlalchemy import event

from app.models.project import Project


@event.listens_for(Project, "before_insert")
@event.listens_for(Project, "before_update")
def validate_project_accounts(mapper: Any, connection: Any, target: Any) -> None:
    """Makes sure projects have at least one account."""
    accounts = target.accounts
    if len(accounts) == 0:
        raise ValueError("Project must have at least one account.")
