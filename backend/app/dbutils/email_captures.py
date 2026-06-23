"""Email capture database utilities."""

from datetime import datetime

from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError

from app.dbutils.utils import managed_commit
from app.models import EmailCapture, db


def get_email_capture_by_email(email: str) -> EmailCapture | None:
    """
    Retrieve an email capture.

    Args:
        email: The email address of the capture to retrieve

    Returns:
        The email capture object
    """
    if not email or not email.strip():
        return None
    query = select(EmailCapture).where(EmailCapture.email == email.strip().lower())
    return db.session.execute(query).scalar_one_or_none()


def get_or_create_email_capture(email: str) -> EmailCapture:
    """
    Get an email capture by email or create it if it doesn't exist.

    Args:
        email: The email address for the email capture

    Returns:
        The email capture object
    """
    email = email.lower().strip()
    if not email:
        raise ValueError("Email is required")

    try:
        email_capture = get_email_capture_by_email(email)
        if not email_capture:
            with managed_commit(commit=True):
                email_capture = EmailCapture(
                    created_at=datetime.now(),
                    email=email,
                    updated_at=datetime.now(),
                )
                db.session.add(email_capture)
        return email_capture
    except SQLAlchemyError:
        db.session.rollback()
        raise
