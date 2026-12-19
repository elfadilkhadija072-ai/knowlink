"""Point d'entrée Flask de la plateforme KNOWLINK (API JSON + build React)."""

from __future__ import annotations

import os
import sys
from pathlib import Path

from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS

ROOT_DIR = Path(__file__).resolve().parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from api.admin import admin_bp
from api.auth import auth_bp
from api.etudiant import etudiant_bp
from api.mentor import mentor_bp
from api.uml import uml_bp
from data.donnees_demo import charger_demo
from models.exceptions import (
    AuthentificationError,
    CapaciteMentorDepasseeError,
    KnowlinkError,
    NoteInvalideError,
    PermissionRefuseeError,
    PrerequisManquantError,
    TransitionStatutError,
)
from services.plateforme import Plateforme

FRONTEND_DIST = ROOT_DIR / "frontend" / "dist"


def _code_http_pour_erreur(err: KnowlinkError) -> int:
    """Associe chaque exception métier KnowlinkError à un code HTTP adapté."""
    if isinstance(err, AuthentificationError):
        return 401
    if isinstance(err, PermissionRefuseeError):
        return 403
    if isinstance(
        err,
        (CapaciteMentorDepasseeError, PrerequisManquantError, TransitionStatutError),
    ):
        return 409
    if isinstance(err, NoteInvalideError):
        return 400
    return 400


def create_app() -> Flask:
    """Crée et configure l'application Flask KNOWLINK."""
    app = Flask(
        __name__,
        static_folder=None,
    )
    app.secret_key = os.environ.get(
        "KNOWLINK_SECRET_KEY", "knowlink-est-tetouan-ia-s3-secret"
    )
    app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
    app.config["SESSION_COOKIE_HTTPONLY"] = True

    CORS(
        app,
        supports_credentials=True,
        origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    )

    # Façade unique en mémoire peuplée avec les données de démonstration
    plateforme = Plateforme()
    charger_demo(plateforme)
    app.config["PLATEFORME"] = plateforme

    # Blueprints API (/api)
    app.register_blueprint(auth_bp)
    app.register_blueprint(etudiant_bp)
    app.register_blueprint(mentor_bp)
    app.register_blueprint(admin_bp)
    app.register_blueprint(uml_bp)

    # Gestionnaire global des exceptions métier POO
    @app.errorhandler(KnowlinkError)
    def handle_knowlink_error(err: KnowlinkError):
        code = _code_http_pour_erreur(err)
        return jsonify({"erreur": str(err), "type": type(err).__name__}), code

    @app.errorhandler(404)
    def handle_not_found(err):
        return jsonify({"erreur": "Ressource introuvable.", "type": "NotFound"}), 404

    # Service du build React en production (SPA fallback)
    @app.route("/", defaults={"path": ""})
    @app.route("/<path:path>")
    def serve_react(path: str):
        if path.startswith("api/"):
            return jsonify({"erreur": "Route API introuvable.", "type": "NotFound"}), 404
        if FRONTEND_DIST.exists():
            fichier = FRONTEND_DIST / path
            if path and fichier.is_file():
                return send_from_directory(str(FRONTEND_DIST), path)
            index = FRONTEND_DIST / "index.html"
            if index.is_file():
                return send_from_directory(str(FRONTEND_DIST), "index.html")
        return jsonify(
            {
                "message": "API KNOWLINK opérationnelle. Buildez le frontend React dans frontend/dist."
            }
        )

    return app


app = create_app()

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
