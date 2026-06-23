"""Account related database utilities."""

import uuid
from collections.abc import Sequence

from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.dbutils.utils import managed_commit
from app.models import Account, Role, db


def create_or_update_user(
    email: str,
    cortico_id: int | None = None,
    first_name: str | None = None,
    last_name: str | None = None,
) -> Account:
    """
    Create or update a user in the database with data from Cortico API.

    Args:
        email: User's email address
        cortico_id: User's Cortico ID
        first_name: User's first name
        last_name: User's last name

    Returns:
        User account object

    Raises:
        ValueError: If required user data is missing
        SQLAlchemyError: If database operation fails
    """
    if not email or not email.strip():
        raise ValueError("Email is required")

    email = email.lower().strip()

    user = get_user_by_email(email)
    if user:
        # Update existing user without committing
        update_user(
            user=user,
            commit=True,
            cortico_id=cortico_id,
            first_name=first_name,
            last_name=last_name,
        )
    else:
        # Create new user
        user = create_user(
            email=email,
            cortico_id=cortico_id,
            first_name=first_name,
            last_name=last_name,
        )
    return user


def create_user(
    email: str,
    commit: bool = True,
    cortico_id: int | None = None,
    first_name: str | None = None,
    last_name: str | None = None,
) -> Account:
    """
    Create a user after validation.

    Args:
        email: The email of the user
        commit: Whether to commit the transaction (default: True)
        cortico_id: The Cortico ID of the user
        first_name: The first name of the user
        last_name: The last name of the user

    Returns:
        The created user account

    Raises:
        ValueError: If required data is missing
        SQLAlchemyError: If database operation fails
    """
    if not email or not email.strip():
        raise ValueError("Email is required")

    user_data = {
        "active": True,
        "cortico_id": cortico_id,
        "email": email,
        "first_name": first_name,
        "fs_uniquifier": str(uuid.uuid4()),
        "last_name": last_name,
    }
    with managed_commit(commit):
        user = Account(**user_data)
        db.session.add(user)
    return user


def get_user_by_cortico_id(cortico_id: int) -> Account | None:
    """
    Get a user by Cortico ID.

    Args:
        cortico_id: The Cortico ID of the user to get

    Returns:
        The user account or None if not found
    """
    if not cortico_id:
        return None

    query = select(Account).where(Account.cortico_id == cortico_id)
    return db.session.execute(query).scalar_one_or_none()


def get_user_by_email(email: str) -> Account | None:
    """
    Get a user by email.

    Args:
        email: The email of the user to get

    Returns:
        The user account or None if not found
    """
    if not email or not email.strip():
        return None

    query = select(Account).where(Account.email == email.lower().strip())
    return db.session.execute(query).scalar_one_or_none()


def get_user_by_id(user_id: int) -> Account | None:
    """
    Get a user by primary key ID.

    Args:
        user_id: The ID of the user to get

    Returns:
        The user account or None if not found
    """
    query = select(Account).where(Account.id == user_id)
    return db.session.execute(query).scalar_one_or_none()


def get_user_roles(account: Account) -> Sequence[Role]:
    """
    Get all roles for an account, eager loading permissions.

    Args:
        account: The account to get roles for

    Returns:
        List of roles (empty if none found)
    """
    if not account:
        return []

    query = (
        select(Role)
        .join(Role.accounts)
        .where(Account.id == account.id)
        .options(selectinload(Role.permissions))
    )
    return db.session.execute(query).scalars().all()


def update_user(
    user: Account,
    commit: bool = True,
    cortico_id: int | None = None,
    first_name: str | None = None,
    last_name: str | None = None,
) -> None:
    """
    Update a user's Cortico data.

    Args:
        user: The user to update
        commit: Whether to commit the transaction (default: True)
        cortico_id: The Cortico ID of the user
        first_name: The first name of the user
        last_name: The last name of the user

    Raises:
        SQLAlchemyError: If database operation fails
    """
    updated = False

    if cortico_id is not None and user.cortico_id != cortico_id:
        user.cortico_id = cortico_id
        updated = True
    if first_name is not None and user.first_name != first_name:
        user.first_name = first_name
        updated = True
    if last_name is not None and user.last_name != last_name:
        user.last_name = last_name
        updated = True

    if updated:
        managed_commit(commit)
