"""Sérialiseurs JSON pour les objets POO de KNOWLINK."""

from __future__ import annotations

from models.competences import Competence, CompetenceMaitrisee
from models.mentorat import Evaluation, Session, Transmission
from models.notification import Notification
from models.parcours import EtapeParcours, Parcours
from models.utilisateurs import Administrateur, Etudiant, Mentor, Utilisateur


def cm_uid(cm: CompetenceMaitrisee) -> int:
    """Identifiant stable d'une CompetenceMaitrisee pour l'API."""
    return cm.etudiant.id * 1000 + cm.competence.id


def session_uid(session: Session) -> int:
    """Identifiant global unique d'une Session pour l'API."""
    return session.transmission.id * 1000 + session.id


def serialize_notification(notif: Notification) -> dict:
    """Sérialise une Notification."""
    return {
        "id": notif.id,
        "message": notif.message,
        "lue": notif.lue,
    }


def serialize_competence(comp: Competence) -> dict:
    """Sérialise une Competence avec ses prérequis."""
    return {
        "id": comp.id,
        "nom": comp.nom,
        "categorie": comp.categorie.value,
        "prerequis": [
            {"id": p.id, "nom": p.nom, "categorie": p.categorie.value}
            for p in comp.prerequis()
        ],
    }


def serialize_competence_maitrisee(cm: CompetenceMaitrisee) -> dict:
    """Sérialise une CompetenceMaitrisee."""
    return {
        "id": cm_uid(cm),
        "etudiant_id": cm.etudiant.id,
        "etudiant_nom": cm.etudiant.nom,
        "competence": serialize_competence(cm.competence),
        "niveau": cm.niveau.name,
        "niveau_valeur": int(cm.niveau),
        "validee": cm.validee,
        "date_obtention": cm.date_obtention.isoformat() if cm.date_obtention else None,
    }


def serialize_etape(etape: EtapeParcours) -> dict:
    """Sérialise une EtapeParcours."""
    return {
        "ordre": etape.ordre,
        "competence_cible": serialize_competence(etape.competence_cible),
        "validee": etape.validee,
        "atteinte": etape.est_atteinte(),
    }


def serialize_parcours(parcours: Parcours) -> dict:
    """Sérialise un Parcours avec ses étapes et sa progression."""
    return {
        "id": parcours.id,
        "titre": parcours.titre,
        "statut": parcours.statut.value,
        "progression": round(parcours.progression(), 1),
        "etudiant_id": parcours.etudiant.id,
        "etudiant_nom": parcours.etudiant.nom,
        "etapes": [serialize_etape(e) for e in parcours.etapes],
    }


def serialize_evaluation(ev: Evaluation) -> dict:
    """Sérialise une Evaluation."""
    return {
        "id": ev.id,
        "note": ev.note,
        "commentaire": ev.commentaire,
        "date": ev.date.isoformat(),
    }


def serialize_session(session: Session) -> dict:
    """Sérialise une Session avec ses évaluations."""
    return {
        "id": session_uid(session),
        "numero": session.id,
        "transmission_id": session.transmission.id,
        "competence_nom": session.transmission.competence.nom,
        "apprenant_id": session.transmission.apprenant.id,
        "apprenant_nom": session.transmission.apprenant.nom,
        "mentor_id": session.transmission.mentor.id,
        "mentor_nom": session.transmission.mentor.nom,
        "date_heure": session.date_heure.isoformat(),
        "duree_min": session.duree_min,
        "type": session.type.value,
        "etat": session.etat,
        "evaluations": [serialize_evaluation(ev) for ev in session.evaluations],
    }


def serialize_transmission(transmission: Transmission) -> dict:
    """Sérialise une Transmission avec ses sessions."""
    return {
        "id": transmission.id,
        "apprenant_id": transmission.apprenant.id,
        "apprenant_nom": transmission.apprenant.nom,
        "mentor_id": transmission.mentor.id,
        "mentor_nom": transmission.mentor.nom,
        "competence": serialize_competence(transmission.competence),
        "statut": transmission.statut.value,
        "sessions": [serialize_session(s) for s in transmission.sessions],
    }


def serialize_utilisateur(user: Utilisateur) -> dict:
    """Sérialise un Utilisateur (Administrateur, Etudiant ou Mentor)."""
    data: dict = {
        "id": user.id,
        "nom": user.nom,
        "email": user.email,
        "role": user.get_role(),
        "notifications_non_lues": sum(1 for n in user.notifications if not n.lue),
    }
    if isinstance(user, Administrateur):
        data["niveau_acces"] = user.niveau_acces
        data["nb_actions"] = len(user.actions)
    if isinstance(user, Etudiant):
        data["niveau"] = user.niveau.value
        data["filiere"] = user.filiere
        data["objectifs"] = list(user.objectifs)
        data["nb_parcours"] = len(user.parcours)
        data["nb_competences_validees"] = len(user.competences_validees)
    if isinstance(user, Mentor):
        data["disponibilites"] = list(user.disponibilites)
        data["capacite_max"] = user.capacite_max
        data["note_moyenne"] = user.note_moyenne
        data["nb_evaluations"] = user.nb_evaluations
        data["competences_validees"] = [
            serialize_competence_maitrisee(cm) for cm in user.competences_validees
        ]
    return data
