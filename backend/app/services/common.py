"""Common services for the application."""

from flask import current_app

from app.dbutils.email_captures import get_or_create_email_capture


def capture_email(email: str) -> bool:
    """
    Capture an email address.

    Args:
        email: The email to capture

    Returns:
        True if the email was captured, False otherwise
    """
    current_app.logger.info(f"Capturing email: {email}")
    if not email or not email.strip():
        current_app.logger.warning(f"Invalid email, capture failed: {email}")
        return False

    try:
        get_or_create_email_capture(email)
        return True
    except Exception as e:
        current_app.logger.warning(f"Error capturing email {email}: {str(e)}")
        return False


def process_new_organization_forage(organization_id: int, user_id: int) -> None:
    """
    Called after sync_organization task completes.
    Kicks off Forage processing for the organization.
    """
    from app.services.forage_processing_tasks import process_organization

    process_organization.delay(organization_id, user_id)


def remove_organization_forage(organization_id: int) -> None:
    """Removes organization from Forage."""
    from app.services.forage_processing_tasks import remove_organization

    current_app.logger.info(f"Removing organization {organization_id} from Forage")
    remove_organization.delay(organization_id)
