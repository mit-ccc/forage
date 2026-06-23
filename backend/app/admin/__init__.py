"""Flask-Admin interface."""

from typing import Any

from flask import Flask, abort, redirect, request, url_for
from flask_admin import Admin, AdminIndexView
from flask_admin.contrib.sqla import ModelView
from flask_admin.theme import Bootstrap4Theme
from flask_security import current_user
from sqlalchemy import inspect

from app import db
from app.models import Account, Organization
from app.services.common import remove_organization_forage
from app.services.common_tasks import process_org_forage_wait_for_unlock
from app.services.cortico_sync_tasks import sync_organization


# Custom ModelView that integrates with Flask-Security for access control
class SecureModelView(ModelView):
    def _handle_view(self, name: str, **kwargs: Any) -> Any:
        """
        Redirect users when a view is not accessible.
        """
        if not self.is_accessible():
            return redirect(url_for("security.login", next=request.url))

    def is_accessible(self) -> Any:
        """
        Check is current user can access this view.
        """
        return (
            current_user.is_active
            and current_user.is_authenticated
            and (current_user.has_role("admin") or current_user.has_role("super_admin"))
        )


# Defines views displayed in the admin interface
class OrganizationModelView(SecureModelView):
    can_create = True
    can_edit = True
    can_delete = True

    column_list = ["name", "cortico_id", "forage_access"]
    column_searchable_list = ["name", "cortico_id"]

    def after_model_change(
        self, form: Any, model: Organization, is_created: bool
    ) -> None:
        """Kick off or remove Forage processing based on forage_access changes."""
        if self._forage_just_enabled:
            sync_organization.apply_async(
                args=[model.to_dict(), current_user.id],
                link=process_org_forage_wait_for_unlock.si(
                    organization_id=model.id,
                    user_id=current_user.id,
                ),
            )
        elif self._forage_just_disabled:
            remove_organization_forage(organization_id=model.id)

    def on_model_change(self, form: Any, model: Organization, is_created: bool) -> None:
        """Detect forage_access changes before model is saved."""
        if not is_created and model.id:
            history = inspect(model).attrs.forage_access.history
            new_value = history.added[0] if history.added else None
            old_value = history.deleted[0] if history.deleted else None
            self._forage_just_enabled = new_value is True and old_value is False
            self._forage_just_disabled = new_value is False and old_value is True
        else:
            self._forage_just_enabled = bool(model.forage_access)
            self._forage_just_disabled = False


# Custom AdminIndexView that integrates with Flask-Security for access control
class SecureAdminIndexView(AdminIndexView):
    def _handle_view(self, name: str, **kwargs: Any) -> Any:
        if not self.is_accessible():
            if current_user.is_authenticated:
                abort(403)  # Forbidden
            return redirect(url_for("security.login", next=request.url))

    def is_accessible(self) -> Any:
        return (
            current_user.is_active
            and current_user.is_authenticated
            and (current_user.has_role("admin") or current_user.has_role("super_admin"))
        )

    def is_visible(self) -> bool:
        """Hide this view from the navbar menu."""
        return False


class UserModelView(SecureModelView):
    can_create = True
    can_edit = True
    can_delete = True

    column_filters = ["active", "projects"]
    # Custom formatters for relationship columns
    column_formatters = {
        "organizations": lambda _view, _ctx, organization_model, _name: (
            ", ".join(
                sorted({
                    project.organization.name
                    for project in organization_model.projects
                    if project.organization
                })
            )
            if organization_model.projects
            else ""
        ),
    }
    # Give the virtual column a nicer label
    column_labels = {"organizations": "Organizations"}
    # Display only the following columns
    column_list = [
        "first_name",
        "last_name",
        "email",
        "cortico_id",
        "active",
        "organizations",
    ]
    column_searchable_list = ["email", "cortico_id"]
    # Format account creation form fields
    form_columns = ("email", "first_name", "last_name", "cortico_id", "projects")


def init_admin(app: Flask) -> Admin:
    admin = Admin(
        app,
        name="Forage Admin",
        theme=Bootstrap4Theme(swatch="spacelab"),
        index_view=SecureAdminIndexView(
            name="", template="admin/index.html", url="/admin"
        ),
    )

    admin.add_view(UserModelView(Account, db.session))
    admin.add_view(OrganizationModelView(Organization, db.session))
    return admin
