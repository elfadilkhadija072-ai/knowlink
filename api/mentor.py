"""Blueprint API pour les cas d'utilisation Mentor."""

from __future__ import annotations

from datetime import datetime

from flask import Blueprint, jsonify, request

from models.enums import TypeSession
from models.exceptions import KnowlinkError, PermissionRefuseeError
from models.mentorat import Session
from models.utilisateurs import Mentor

from .auth import (
    documenter_route,
    get_plateforme,
    get_utilisateur_courant,
    role_requis,
)
from .serializers import serialize_session, serialize_transmission, session_uid

mentor_bp = Blueprint("mentor", __name__, url_prefix="/api")


def _trouver_session_mentor(session_id: int, mentor: Mentor) -> Session:
    """Retrouve une session et vérifie qu'elle appartient au mentor connecté."""
    plateforme = get_plateforme()
    for transmission in plateforme.transmissions.values():
        for sess in transmission.sessions:
            if session_uid(sess) == session_id:
                if transmission.mentor != mentor:
                    raise PermissionRefuseeError(
                        "Vous n'êtes pas le mentor de cette session."
                    )
                return sess
    raise KnowlinkError(f"Session #{session_id} introuvable.")


@mentor_bp.post("/transmissions/<int:transmission_id>/accepter")
@role_requis("MENTOR")
@documenter_route("MENTOR", "Accepter une demande de mentorat")
def accepter_transmission(transmission_id: int):
    """Permet au mentor d'accepter une demande de transmission."""
    plateforme = get_plateforme()
    mentor = get_utilisateur_courant()
    assert isinstance(mentor, Mentor)
    transmission = plateforme.trouver_transmission(transmission_id)
    if transmission is None:
        raise KnowlinkError(f"Transmission #{transmission_id} introuvable.")
    if transmission.mentor != mentor:
        raise PermissionRefuseeError(
            "Vous ne pouvez accepter que vos propres demandes de mentorat."
        )
    mentor.accepter_demande(transmission)
    return jsonify({"transmission": serialize_transmission(transmission)})


@mentor_bp.post("/transmissions/<int:transmission_id>/sessions")
@role_requis("MENTOR")
@documenter_route("MENTOR", "Planifier une session de mentorat")
def planifier_session(transmission_id: int):
    """Planifie une nouvelle session sur une transmission acceptée ou en cours."""
    plateforme = get_plateforme()
    mentor = get_utilisateur_courant()
    assert isinstance(mentor, Mentor)
    transmission = plateforme.trouver_transmission(transmission_id)
    if transmission is None:
        raise KnowlinkError(f"Transmission #{transmission_id} introuvable.")
    if transmission.mentor != mentor:
        raise PermissionRefuseeError(
            "Seul le mentor concerné peut planifier une session."
        )
    data = request.get_json(silent=True) or {}
    date_str = str(data.get("date_heure", "")).strip()
    if not date_str:
        raise KnowlinkError("Le champ 'date_heure' est requis (format ISO).")
    try:
        date_heure = datetime.fromisoformat(date_str)
    except ValueError as exc:
        raise KnowlinkError("Format de date invalide (attendu : ISO 8601).") from exc

    duree_min = int(data.get("duree_min", 60))
    type_raw = str(data.get("type", "EN_LIGNE")).upper()
    try:
        type_session = TypeSession[type_raw]
    except KeyError as exc:
        raise KnowlinkError(
            "Type de session invalide : choisissez 'PRESENTIEL' ou 'EN_LIGNE'."
        ) from exc

    try:
        sess = transmission.planifier_session(date_heure, duree_min, type_session)
    except ValueError as exc:
        raise KnowlinkError(str(exc)) from exc

    return jsonify(
        {
            "session": serialize_session(sess),
            "transmission": serialize_transmission(transmission),
        }
    ), 201


@mentor_bp.post("/sessions/<int:session_id>/demarrer")
@role_requis("MENTOR")
@documenter_route("MENTOR", "Démarrer une session")
def demarrer_session(session_id: int):
    """Passe une session de PLANIFIEE à EN_COURS."""
    mentor = get_utilisateur_courant()
    assert isinstance(mentor, Mentor)
    sess = _trouver_session_mentor(session_id, mentor)
    sess.demarrer()
    return jsonify({"session": serialize_session(sess)})


@mentor_bp.post("/sessions/<int:session_id>/terminer")
@role_requis("MENTOR")
@documenter_route("MENTOR", "Terminer une session")
def terminer_session(session_id: int):
    """Passe une session de EN_COURS à TERMINEE."""
    mentor = get_utilisateur_courant()
    assert isinstance(mentor, Mentor)
    sess = _trouver_session_mentor(session_id, mentor)
    sess.terminer()
    return jsonify({"session": serialize_session(sess)})
