"""Tests the Conversation model."""

from datetime import datetime

import pytest
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models import Account, Conversation, Project
from tests.constants import TEST_CORTICO_ID, TEST_RECORDING_PLATFORM, TEST_TITLE


def test_conversation_create(db_session: Session, project: Project) -> None:
    """Test creating conversation."""
    now = datetime.now()
    test_conversation = Conversation(
        title=TEST_TITLE,
        recording_platform=TEST_RECORDING_PLATFORM,
        last_updated=now,
        cortico_id=TEST_CORTICO_ID,
        projects=[project],
    )
    db_session.add(test_conversation)
    db_session.flush()

    # Commit changes
    db_session.commit()

    found_conversation = db_session.execute(
        select(Conversation).where(Conversation.title == TEST_TITLE)
    ).scalar_one()
    assert found_conversation is not None

    # Check fields
    assert found_conversation.title == TEST_TITLE
    assert found_conversation.recording_platform == TEST_RECORDING_PLATFORM
    assert found_conversation.last_updated == now
    assert found_conversation.cortico_id == TEST_CORTICO_ID

    # Check project relationship
    assert len(found_conversation.projects) == 1
    assert found_conversation.projects == [project]
    assert found_conversation.projects[0].id == project.id
    conversation_project_query = (
        select(Project.id)
        .select_from(Project)
        .join(Conversation.projects.property.secondary)
        .join(Conversation)
        .where(Conversation.id == found_conversation.id)
    )
    conversation_project_result = db_session.execute(
        conversation_project_query
    ).scalar_one_or_none()
    assert conversation_project_result is not None
    assert conversation_project_result == project.id


@pytest.mark.parametrize(
    "use_project, title, recording_platform, cortico_id",
    [
        (True, None, TEST_RECORDING_PLATFORM, TEST_CORTICO_ID),
        (True, TEST_TITLE, None, TEST_CORTICO_ID),
        (False, TEST_TITLE, TEST_RECORDING_PLATFORM, TEST_CORTICO_ID),
    ],
)
def test_invalid_conversation_create(
    db_session: Session,
    project: Project,
    use_project: bool,
    title: str | None,
    recording_platform: str | None,
    cortico_id: int | None,
) -> None:
    """Test creating conversation with invalid fields (should fail)."""
    test_projects = [project] if use_project else None

    with pytest.raises((IntegrityError, TypeError)):
        # Create conversation
        test_conversation = Conversation(
            title=title,
            recording_platform=recording_platform,
            last_updated=datetime.now(),
            cortico_id=cortico_id,
            projects=test_projects,
        )
        db_session.add(test_conversation)
        db_session.commit()


def test_conversation_update(db_session: Session, project: Project) -> None:
    """Test updating conversation."""
    test_conversation = Conversation(
        title=TEST_TITLE,
        recording_platform=TEST_RECORDING_PLATFORM,
        last_updated=datetime.now(),
        projects=[project],
    )
    db_session.add(test_conversation)
    db_session.commit()

    # Update conversation title
    updated_title = f"{test_conversation.title}_updated"
    test_conversation.title = updated_title
    db_session.commit()

    # Verify update
    updated_conversation = db_session.get(Conversation, test_conversation.id)
    assert updated_conversation is not None
    assert updated_conversation.title == updated_title


def test_conversation_delete(db_session: Session, project: Project) -> None:
    """Test deleting conversation."""
    test_conversation = Conversation(
        title=TEST_TITLE,
        recording_platform=TEST_RECORDING_PLATFORM,
        last_updated=datetime.now(),
        projects=[project],
    )
    db_session.add(test_conversation)
    db_session.commit()

    # Delete conversation
    db_session.delete(test_conversation)
    db_session.commit()

    # Verify deletion
    assert db_session.get(Conversation, test_conversation.id) is None


def test_not_cascading_conversation_delete(
    db_session: Session,
    account: Account,
    project: Project,
) -> None:
    """
    Verify deleting conversation doesn't delete associated project or account.
    """
    test_conversation = Conversation(
        title=TEST_TITLE,
        recording_platform=TEST_RECORDING_PLATFORM,
        last_updated=datetime.now(),
        cortico_id=TEST_CORTICO_ID,
        projects=[project],
    )
    db_session.add(test_conversation)
    db_session.flush()

    db_session.delete(test_conversation)
    db_session.commit()

    # Should not delete projects, accounts
    assert db_session.get(Project, project.id) is not None
    assert db_session.get(Account, account.id) is not None


def test_conversation_repr(db_session: Session, project: Project) -> None:
    """Test conversation string representation."""
    test_conversation = Conversation(
        title=TEST_TITLE,
        recording_platform=TEST_RECORDING_PLATFORM,
        last_updated=datetime.now(),
        cortico_id=TEST_CORTICO_ID,
        projects=[project],
    )
    db_session.add(test_conversation)
    db_session.commit()

    expected_repr = (
        f"<Conversation(id={test_conversation.id},cortico_id="
        f"{test_conversation.cortico_id},project="
        f"{[project.name for project in test_conversation.projects]})>"
    )
    assert repr(test_conversation) == expected_repr
