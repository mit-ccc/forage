"""Enumeration fields for data models."""

import enum


class ForageQueryType(enum.Enum):
    """Type of Forage query."""

    search = "search"
    analysis = "analysis"


class PermissionOperation(enum.Enum):
    """Operation of permission."""

    create = "create"
    read = "read"
    update = "update"
    delete = "delete"


class Visibility(enum.Enum):
    """Visibility on scale from public to private."""

    conversation_only = "conversation_only"
    project_only = "project_only"
    organization_only = "organization_only"
    public = "public"
