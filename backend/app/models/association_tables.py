"""Association tables."""

from app.models.core import db

# Accounts and projects (unidirectional, account -> project)
account_project = db.Table(
    "account_project",
    db.Column("account_id", db.ForeignKey("account.id"), primary_key=True),
    db.Column("project_id", db.ForeignKey("project.id"), primary_key=True),
)

# Accounts and roles (unidirectional, account -> role)
account_role = db.Table(
    "account_role",
    db.Column("account_id", db.ForeignKey("account.id"), primary_key=True),
    db.Column("role_id", db.ForeignKey("role.id"), primary_key=True),
)


# Forage query corpora (unidirectional, forage query -> project)
forage_query_corpus = db.Table(
    "forage_query_corpus",
    db.Column("forage_query_id", db.ForeignKey("forage_query.id"), primary_key=True),
    db.Column(
        "project_id", db.ForeignKey("project.id", ondelete="CASCADE"), primary_key=True
    ),
)


# Projects and conversations (bidirectional)
project_conversation = db.Table(
    "project_conversation",
    db.Column("project_id", db.ForeignKey("project.id"), primary_key=True),
    db.Column("conversation_id", db.ForeignKey("conversation.id"), primary_key=True),
)

# Roles and permissions (unidirectional, role -> permission)
role_permission = db.Table(
    "role_permission",
    db.Column("role_id", db.ForeignKey("role.id"), primary_key=True),
    db.Column("permission_id", db.ForeignKey("permission.id"), primary_key=True),
)
