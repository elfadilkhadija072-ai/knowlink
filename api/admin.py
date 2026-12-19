"""Blueprint API pour les cas d'utilisation Administrateur."""

from __future__ import annotations

from flask import Blueprint, current_app, jsonify, request

from models.competences import CompetenceMaitrisee
from models.exceptions import KnowlinkError
from models.utilisateurs import Administrateur, Etudiant

from .auth import (
    documenter_route,
    get_plateforme,
    get_utilisateur_courant,
    role_requis,
)
from .serializers import cm_uid, serialize_competence_maitrisee

admin_bp = Blueprint("admin", __name__, url_prefix="/api")


def _trouver_cm(cm_id: int) -> CompetenceMaitrisee:
    """Retrouve une CompetenceMaitrisee par son identifiant API."""
    plateforme = get_plateforme()
    for user in plateforme.utilisateurs.values():
        if isinstance(user, Etudiant):
            for cm in user.competences_maitrisees:
                if cm_uid(cm) == cm_id:
                    return cm
    raise KnowlinkError(f"Compétence maîtrisée #{cm_id} introuvable.")


@admin_bp.get("/admin/competences-a-valider")
@role_requis("ADMIN")
@documenter_route("ADMIN", "Lister les compétences en attente de validation")
def competences_a_valider():
    """Retourne toutes les compétences maîtrisées non encore validées."""
    plateforme = get_plateforme()
    en_attente = [
        serialize_competence_maitrisee(cm)
        for user in plateforme.utilisateurs.values()
        if isinstance(user, Etudiant)
        for cm in user.competences_maitrisees
        if not cm.validee
    ]
    return jsonify({"competences": en_attente})


@admin_bp.post("/admin/competences/<int:cm_id>/valider")
@role_requis("ADMIN")
@documenter_route("ADMIN", "Valider une compétence d'étudiant")
def valider_competence(cm_id: int):
    """Valide une compétence maîtrisée via Administrateur.valider_competence."""
    admin = get_utilisateur_courant()
    assert isinstance(admin, Administrateur)
    cm = _trouver_cm(cm_id)
    admin.valider_competence(cm)
    return jsonify({"competence_maitrisee": serialize_competence_maitrisee(cm)})


@admin_bp.post("/admin/moderer")
@role_requis("ADMIN")
@documenter_route("ADMIN", "Modérer un contenu")
def moderer():
    """Enregistre une action de modération via Administrateur.moderer."""
    admin = get_utilisateur_courant()
    assert isinstance(admin, Administrateur)
    data = request.get_json(silent=True) or {}
    contenu = str(data.get("contenu", "")).strip()
    if not contenu:
        raise KnowlinkError("Le champ 'contenu' est requis.")
    admin.moderer(contenu)
    return jsonify({"message": "Action de modération enregistrée.", "actions": list(admin.actions)})


@admin_bp.get("/admin/actions")
@role_requis("ADMIN")
@documenter_route("ADMIN", "Consulter le journal des actions admin")
def journal_actions():
    """Retourne la liste des actions journalisées par l'administrateur connecté."""
    admin = get_utilisateur_courant()
    assert isinstance(admin, Administrateur)
    return jsonify({"actions": list(admin.actions)})


@admin_bp.get("/routes")
@role_requis("ADMIN")
@documenter_route("ADMIN", "Inspecter les routes Flask exposées")
def lister_routes():
    """Liste dynamiquement toutes les routes Flask /api via app.url_map."""
    routes = []
    for rule in current_app.url_map.iter_rules():
        if not rule.rule.startswith("/api"):
            continue
        endpoint_fn = current_app.view_functions.get(rule.endpoint)
        methodes = sorted(m for m in rule.methods if m not in ("HEAD", "OPTIONS"))
        role = getattr(endpoint_fn, "_role_requis", "TOUS")
        cas_utilisation = getattr(endpoint_fn, "_cas_utilisation", rule.endpoint)
        routes.append(
            {
                "url": rule.rule,
                "methodes": methodes,
                "endpoint": rule.endpoint,
                "role_requis": role,
                "cas_utilisation": cas_utilisation,
            }
        )
    routes.sort(key=lambda r: (r["url"], r["methodes"]))
    return jsonify({"routes": routes})
