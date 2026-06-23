"""API endpoints to serve frontend files."""

import os

from flask import Blueprint, Response, current_app, send_from_directory

frontend_bp = Blueprint("frontend", __name__)


@frontend_bp.route("/forage/", defaults={"path": ""})
@frontend_bp.route("/forage/<path:path>")
def forage(path: str) -> Response:
    """
    Serve a file from Forage's static folder.
    If the file does not exist, serve the index.html file.

    Args:
        path: The path of the file to serve.

    Returns:
        A Response object with the file content.
    """
    folder = os.path.join(current_app.static_folder or "", "forage")
    target = (
        path if (path and os.path.exists(os.path.join(folder, path))) else "index.html"
    )
    return send_from_directory(directory=folder, path=target)  # type: ignore[call-arg]
