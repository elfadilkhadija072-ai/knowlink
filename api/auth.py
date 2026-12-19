"""Authentification, décorateurs de rôles et métadonnées de routes."""

from __future__ import annotations

from functools import wraps
from typing import Callable

from flask import Blueprint, current_app, jsonify, request, session

from models.exceptions import AuthentificationError, PermissionRefuseeError
from models.utilisateurs import Utilisateur
from services.plateforme import Plateforme

from .serializers import serialize_utilisateur

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")

# Registre des métadonnées de routes pour /api/routes
ROUTE_META: dict[str, dict[str, str]] = {}


def get_plateforme() -> Plateforme:
    """Retourne l'instance partagée de la façade Plateforme."""
    return current_app.config["PLATEFORME"]


def get_utilisateur_courant() -> Utilisateur | None:
    """Retourne l'utilisateur connecté depuis la session Flask, ou None."""
    user_id = session.get("user_id")
    if user_id is None:
        return None
    return get_plateforme().trouver_utilisateur(int(user_id))


def documenter_route(role: str, cas_utilisation: str) -> Callable:
    """Enregistre le rôle requis et le cas d'utilisation d'une vue Flask."""

    def decorateur(fn: Callable) -> Callable:
        fn._role_requis = role  # type: ignore[attr-defined]
        fn._cas_utilisation = cas_utilisation  # type: ignore[attr-defined]
        return fn

    return decorateur


def role_requis(role: str) -> Callable:
    """Vérifie la connexion et le rôle requis (un Mentor hérite d'Etudiant)."""

    def decorateur(fn: Callable) -> Callable:
        @wraps(fn)
        def wrapper(*args, **kwargs):
            utilisateur = get_utilisateur_courant()
            if utilisateur is None:
                raise AuthentificationError("Authentification requise.")
            role_actuel = utilisateur.get_role()
            autorise = (
                role_actuel == role
                or (role == "ETUDIANT" and role_actuel == "MENTOR")
                or role == "TOUS"
            )
            if not autorise:
                raise PermissionRefuseeError(
                    f"Accès refusé : le rôle {role} est requis (votre rôle : {role_actuel})."
                )
            return fn(*args, **kwargs)

        wrapper._role_requis = role  # type: ignore[attr-defined]
        if hasattr(fn, "_cas_utilisation"):
            wrapper._cas_utilisation = fn._cas_utilisation  # type: ignore[attr-defined]
        return wrapper

    return decorateur


@auth_bp.post("/login")
@documenter_route("PUBLIC", "Se connecter")
def login():
    """Authentifie un utilisateur et ouvre une session Flask."""
    data = request.get_json(silent=True) or {}
    email = str(data.get("email", ""))
    mot_de_passe = str(data.get("mot_de_passe", data.get("password", "")))
    utilisateur = get_plateforme().authentifier(email, mot_de_passe)
    session["user_id"] = utilisateur.id
    return jsonify({"utilisateur": serialize_utilisateur(utilisateur)})


@auth_bp.post("/logout")
@documenter_route("TOUS", "Se déconnecter")
def logout():
    """Ferme la session Flask courante."""
    session.pop("user_id", None)
    return jsonify({"message": "Déconnexion réussie."})


@auth_bp.get("/me")
@role_requis("TOUS")
@documenter_route("TOUS", "Consulter son profil")
def me():
    """Retourne le profil de l'utilisateur connecté."""
    utilisateur = get_utilisateur_courant()
    assert utilisateur is not None
    return jsonify({"utilisateur": serialize_utilisateur(utilisateur)})
