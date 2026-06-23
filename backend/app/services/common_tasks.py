"""Common Celery tasks for the backend."""

from typing import Any

import requests
from flask import current_app

from app.celery import celery_app
from app.dbutils.projects import get_organization_by_id_with_projects
from app.services.common import process_new_organization_forage
from app.utils.common import (
    COLLECTION_RESOURCE_TYPE,
    COLLECTION_SYNC_LOCK_TYPE,
    ORGANIZATION_SYNC_LOCK_TYPE,
    is_lock_in_progress,
)


@celery_app.task(
    bind=True,
    autoretry_for=(requests.ConnectionError, requests.Timeout),
    default_retry_delay=30,
    max_retries=60,
    queue="background",  # Low-priority queue
    retry_backoff=True,
)  # type: ignore[untyped-decorator]
def process_org_forage_wait_for_unlock(
    self: Any, organization_id: int, user_id: int
) -> None:
    """
    Wait for an organization/its collection's lock(s) to be released
    before kicking off Forage processing.

    Args:
        organization_id: The CCC ID of the organization to wait for
        user_id: The ID of the user to process Forage for
    """
    organization = get_organization_by_id_with_projects(organization_id)
    if organization is None or organization.cortico_id is None:
        current_app.logger.error(
            f"Organization {organization_id} not found or missing cortico_id"
        )
        return

    if is_lock_in_progress(
        lock_type=ORGANIZATION_SYNC_LOCK_TYPE, object_id=organization.cortico_id
    ):
        current_app.logger.info(
            f"Organization {organization.cortico_id} locked, retrying..."
        )
        raise self.retry()

    collection_cortico_ids = [
        project.cortico_id
        for project in organization.projects
        if project.cortico_resource_type == COLLECTION_RESOURCE_TYPE
        and project.cortico_id is not None
    ]

    for collection_cortico_id in collection_cortico_ids:
        if is_lock_in_progress(
            lock_type=COLLECTION_SYNC_LOCK_TYPE, object_id=collection_cortico_id
        ):
            current_app.logger.info(
                f"Collection {collection_cortico_id} locked, retrying..."
            )
            raise self.retry()

    process_new_organization_forage(organization_id=organization_id, user_id=user_id)
