"""Tests the EmailCapture model."""

from datetime import datetime

import pytest
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError, StatementError
from sqlalchemy.orm import Session

from app.models import EmailCapture
from tests.constants import TEST_EMAIL


def test_email_capture_create(db_session: Session) -> None:
    """Test creating email capture."""
    created_at = datetime.now()
    updated_at = created_at
    test_email_capture = EmailCapture(
        email=TEST_EMAIL,
        created_at=created_at,
        updated_at=updated_at,
    )
    db_session.add(test_email_capture)
    db_session.commit()

    found_email_capture = db_session.execute(
        select(EmailCapture).where(EmailCapture.email == TEST_EMAIL)
    ).scalar_one()
    assert found_email_capture is not None

    # Check fields
    assert found_email_capture.email == TEST_EMAIL
    assert found_email_capture.created_at == created_at
    assert found_email_capture.updated_at == updated_at


def test_invalid_email_capture_create(db_session: Session) -> None:
    """Test creating email capture with invalid email (should fail)."""
    with pytest.raises((IntegrityError, StatementError)):
        test_email_capture = EmailCapture(
            email=None,
            created_at=datetime.now(),
            updated_at=datetime.now(),
        )
        db_session.add(test_email_capture)
        db_session.commit()


def test_email_capture_update(db_session: Session) -> None:
    """Test updating email capture."""
    test_email_capture = EmailCapture(email=TEST_EMAIL)
    db_session.add(test_email_capture)
    db_session.commit()

    # Update email capture entry email
    new_email = "new_email@test.com"
    test_email_capture.email = new_email
    db_session.commit()

    # Verify update
    updated_email_capture = db_session.get(EmailCapture, test_email_capture.id)
    assert updated_email_capture is not None


def test_email_capture_delete(db_session: Session) -> None:
    """Test deleting email capture."""
    test_email_capture = EmailCapture(email=TEST_EMAIL)
    db_session.add(test_email_capture)
    db_session.commit()

    # Delete email capture
    db_session.delete(test_email_capture)
    db_session.commit()

    # Verify deletion
    assert db_session.get(EmailCapture, test_email_capture.id) is None


def test_email_capture_delete_relationships(db_session: Session) -> None:
    """Test deleting email capture."""
    test_email_capture = EmailCapture(email=TEST_EMAIL)
    db_session.add(test_email_capture)
    db_session.flush()

    # Delete email capture
    db_session.delete(test_email_capture)
    db_session.commit()

    # Verify deletion
    assert db_session.get(EmailCapture, test_email_capture.id) is None


def test_email_uniqueness_constraint(db_session: Session) -> None:
    """Test email uniqueness constraint."""
    test_email_capture = EmailCapture(email=TEST_EMAIL)
    db_session.add(test_email_capture)
    db_session.flush()

    with pytest.raises(IntegrityError):
        db_session.add(EmailCapture(email=TEST_EMAIL))
        db_session.commit()


def test_email_capture_repr(db_session: Session) -> None:
    """Test email capture string representation."""
    test_email_capture = EmailCapture(email=TEST_EMAIL)
    db_session.add(test_email_capture)
    db_session.commit()

    expected_repr = (
        f"<EmailCapture(id={test_email_capture.id},email='{test_email_capture.email}')>"
    )
    assert repr(test_email_capture) == expected_repr
