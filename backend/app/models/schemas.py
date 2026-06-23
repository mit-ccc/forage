"""Pydantic schemas."""

from datetime import datetime
from typing import Any

from pydantic import BaseModel

from app.models.enums import PermissionOperation


class Account(BaseModel):
    active: bool
    confirmed_at: datetime
    cortico_id: int | None
    current_login_at: datetime
    current_login_ip: str
    demographics: dict[str, Any]
    email: str
    first_name: str | None
    fs_uniquifier: str
    id: int
    last_login_at: datetime
    last_login_ip: str
    last_name: str | None
    login_count: int
    password: str | None
    settings: dict[str, Any]
    projects: list["Project"]
    roles: list["Role"]

    class Config:
        from_attributes: bool = True


class Conversation(BaseModel):
    cortico_id: int | None
    id: int
    last_updated: datetime
    recording_platform: str
    title: str
    project: "Project"
    project_id: int

    class Config:
        from_attributes: bool = True


class Organization(BaseModel):
    cortico_id: int | None
    description: str | None
    id: int
    name: str

    class Config:
        from_attributes: bool = True


class Permission(BaseModel):
    id: int
    operation: PermissionOperation
    resource: str
    resource_cortico_id: int

    class Config:
        from_attributes: bool = True


class Project(BaseModel):
    cortico_id: int | None
    cortico_resource_type: str | None
    description: str | None
    id: int
    name: str
    accounts: list["Account"]
    organization: "Organization"
    organization_id: int
    parent_project: "Project | None"
    parent_project_id: int | None

    class Config:
        from_attributes: bool = True


class Role(BaseModel):
    cortico_id: int
    id: int
    name: str
    resource: str
    resource_cortico_id: int
    accounts: list["Account"]
    organization: "Organization | None"
    organization_id: int | None
    permissions: list["Permission"]
    project: "Project | None"
    project_id: int | None

    class Config:
        from_attributes: bool = True
