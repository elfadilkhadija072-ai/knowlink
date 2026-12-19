"""Blueprint API pour les cas d'utilisation Étudiant et communs."""

from __future__ import annotations

from flask import Blueprint, jsonify, request

from models.competences import CompetenceMaitrisee
from models.enums import Niveau, Statut
from models.exceptions import KnowlinkError, PermissionRefuseeError
from models.mentorat import Session
from models.utilisateurs import Administrateur, Etudiant, Mentor

from .auth import (
    documenter_route,
    get_plateforme,
    get_utilisateur_courant,
    role_requis,
)
from .serializers import (
    serialize_competence,
    serialize_competence_maitrisee,
    serialize_evaluation,
    serialize_notification,
    serialize_parcours,
    serialize_session,
    serialize_transmission,
    serialize_utilisateur,
    session_uid,
)

etudiant_bp = Blueprint("etudiant", __name__, url_prefix="/api")


def _trouver_session(session_id: int) -> Session:
    """Retrouve une Session par son identifiant global API."""
    plateforme = get_plateforme()
    for transmission in plateforme.transmissions.values():
        for sess in transmission.sessions:
            if session_uid(sess) == session_id:
                return sess
    raise KnowlinkError(f"Session #{session_id} introuvable.")


@etudiant_bp.get("/dashboard")
@role_requis("TOUS")
@documenter_route("TOUS", "Consulter le tableau de bord")
def dashboard():
    """Retourne les indicateurs adaptés au rôle de l'utilisateur connecté."""
    plateforme = get_plateforme()
    user = get_utilisateur_courant()
    assert user is not None
    role = user.get_role()

    indicateurs: dict = {
        "role": role,
        "notifications_non_lues": sum(1 for n in user.notifications if not n.lue),
    }

    if isinstance(user, Administrateur):
        a_valider = sum(
            1
            for u in plateforme.utilisateurs.values()
            if isinstance(u, Etudiant)
            for cm in u.competences_maitrisees
            if not cm.validee
        )
        indicateurs.update(
            {
                "nb_utilisateurs": len(plateforme.utilisateurs),
                "nb_mentors": len(plateforme.liste_mentors()),
                "nb_etudiants": len(plateforme.liste_etudiants()),
                "nb_competences": len(plateforme.competences),
                "competences_a_valider": a_valider,
                "nb_transmissions": len(plateforme.transmissions),
                "nb_actions": len(user.actions),
            }
        )
    elif isinstance(user, Etudiant):
        mes_transmissions = [
            t
            for t in plateforme.transmissions.values()
            if t.apprenant == user or t.mentor == user
        ]
        prog_moy = (
            round(sum(p.progression() for p in user.parcours) / len(user.parcours), 1)
            if user.parcours
            else 0.0
        )
        indicateurs.update(
            {
                "nb_parcours": len(user.parcours),
                "progression_moyenne": prog_moy,
                "nb_competences_validees": len(user.competences_validees),
                "nb_transmissions": len(mes_transmissions),
                "nb_demandes_en_attente": sum(
                    1
                    for t in plateforme.transmissions.values()
                    if t.mentor == user and t.statut == Statut.EN_ATTENTE
                ),
            }
        )
        if isinstance(user, Mentor):
            indicateurs.update(
                {
                    "note_moyenne": user.note_moyenne,
                    "nb_evaluations": user.nb_evaluations,
                    "capacite_max": user.capacite_max,
                    "transmissions_actives": sum(
                        1
                        for t in plateforme.transmissions.values()
                        if t.mentor == user
                        and t.statut in (Statut.ACCEPTEE, Statut.EN_COURS)
                    ),
                }
            )

    return jsonify(
        {
            "utilisateur": serialize_utilisateur(user),
            "indicateurs": indicateurs,
        }
    )


@etudiant_bp.get("/notifications")
@role_requis("TOUS")
@documenter_route("TOUS", "Consulter ses notifications")
def lister_notifications():
    """Retourne les notifications de l'utilisateur connecté."""
    user = get_utilisateur_courant()
    assert user is not None
    notifs = [serialize_notification(n) for n in reversed(user.notifications)]
    return jsonify({"notifications": notifs})


@etudiant_bp.post("/notifications/<int:notif_id>/lue")
@role_requis("TOUS")
@documenter_route("TOUS", "Marquer une notification comme lue")
def marquer_notification_lue(notif_id: int):
    """Marque une notification comme lue."""
    user = get_utilisateur_courant()
    assert user is not None
    for notif in user.notifications:
        if notif.id == notif_id:
            notif.marquer_lue()
            return jsonify({"notification": serialize_notification(notif)})
    raise KnowlinkError(f"Notification #{notif_id} introuvable.")


@etudiant_bp.get("/recommandations")
@role_requis("ETUDIANT")
@documenter_route("ETUDIANT", "Consulter les recommandations de mentors")
def recommandations():
    """Recommande des mentors selon la stratégie choisie (competences|reputation)."""
    plateforme = get_plateforme()
    user = get_utilisateur_courant()
    assert isinstance(user, Etudiant)
    strategie = request.args.get("strategie", "competences").strip().lower()
    if strategie not in ("competences", "reputation"):
        raise KnowlinkError(
            "Stratégie invalide : choisissez 'competences' ou 'reputation'."
        )
    top_n = request.args.get("top_n", default=4, type=int) or 4
    moteur = plateforme.obtenir_moteur(strategie=strategie, top_n=top_n)
    mentors = moteur.recommander(user)
    resultats = [
        {
            "mentor": serialize_utilisateur(mentor),
            "score": moteur.score(user, mentor),
        }
        for mentor in mentors
    ]
    return jsonify({"strategie": strategie, "recommandations": resultats})


@etudiant_bp.get("/competences")
@role_requis("TOUS")
@documenter_route("TOUS", "Consulter le catalogue de compétences")
def lister_competences():
    """Liste toutes les compétences disponibles sur la plateforme."""
    plateforme = get_plateforme()
    return jsonify(
        {
            "competences": [
                serialize_competence(c) for c in plateforme.competences.values()
            ]
        }
    )


@etudiant_bp.get("/mes-competences")
@role_requis("ETUDIANT")
@documenter_route("ETUDIANT", "Consulter ses compétences maîtrisées")
def mes_competences():
    """Retourne les compétences maîtrisées de l'étudiant connecté."""
    user = get_utilisateur_courant()
    assert isinstance(user, Etudiant)
    return jsonify(
        {
            "competences_maitrisees": [
                serialize_competence_maitrisee(cm) for cm in user.competences_maitrisees
            ]
        }
    )


@etudiant_bp.post("/mes-competences")
@role_requis("ETUDIANT")
@documenter_route("ETUDIANT", "Déclarer une compétence maîtrisée")
def ajouter_ma_competence():
    """Ajoute une compétence maîtrisée à l'étudiant connecté (en attente de validation)."""
    plateforme = get_plateforme()
    user = get_utilisateur_courant()
    assert isinstance(user, Etudiant)
    data = request.get_json(silent=True) or {}
    comp_id = data.get("competence_id")
    niveau_raw = str(data.get("niveau", "DEBUTANT")).upper()

    if comp_id is None:
        raise KnowlinkError("Le champ 'competence_id' est requis.")
    comp = plateforme.trouver_competence(int(comp_id))
    if comp is None:
        raise KnowlinkError(f"Compétence #{comp_id} introuvable.")
    try:
        niveau = Niveau[niveau_raw]
    except KeyError as exc:
        raise KnowlinkError(f"Niveau invalide : {niveau_raw}.") from exc

    for existante in user.competences_maitrisees:
        if existante.competence == comp:
            raise KnowlinkError(f"Vous avez déjà déclaré la compétence '{comp.nom}'.")

    cm = CompetenceMaitrisee(etudiant=user, competence=comp, niveau=niveau)
    user.ajouter_competence_maitrisee(cm)
    return jsonify({"competence_maitrisee": serialize_competence_maitrisee(cm)}), 201


@etudiant_bp.get("/parcours")
@role_requis("ETUDIANT")
@documenter_route("ETUDIANT", "Consulter ses parcours d'apprentissage")
def lister_parcours():
    """Liste les parcours de l'étudiant connecté."""
    user = get_utilisateur_courant()
    assert isinstance(user, Etudiant)
    return jsonify({"parcours": [serialize_parcours(p) for p in user.parcours]})


@etudiant_bp.post("/parcours")
@role_requis("ETUDIANT")
@documenter_route("ETUDIANT", "Créer un parcours d'apprentissage")
def creer_parcours():
    """Crée un nouveau parcours d'apprentissage."""
    user = get_utilisateur_courant()
    assert isinstance(user, Etudiant)
    data = request.get_json(silent=True) or {}
    titre = str(data.get("titre", "")).strip()
    if not titre:
        raise KnowlinkError("Le titre du parcours est obligatoire.")
    parcours = user.creer_parcours(titre)
    return jsonify({"parcours": serialize_parcours(parcours)}), 201


@etudiant_bp.post("/parcours/<int:parcours_id>/etapes")
@role_requis("ETUDIANT")
@documenter_route("ETUDIANT", "Ajouter une étape à un parcours")
def ajouter_etape(parcours_id: int):
    """Ajoute une étape ciblant une compétence dans un parcours."""
    plateforme = get_plateforme()
    user = get_utilisateur_courant()
    assert isinstance(user, Etudiant)
    parcours = next((p for p in user.parcours if p.id == parcours_id), None)
    if parcours is None:
        raise KnowlinkError(f"Parcours #{parcours_id} introuvable.")

    data = request.get_json(silent=True) or {}
    comp_id = data.get("competence_id")
    if comp_id is None:
        raise KnowlinkError("Le champ 'competence_id' est requis.")
    comp = plateforme.trouver_competence(int(comp_id))
    if comp is None:
        raise KnowlinkError(f"Compétence #{comp_id} introuvable.")
    ordre = data.get("ordre")
    etape = parcours.ajouter_etape(comp, int(ordre) if ordre is not None else None)
    return jsonify({"parcours": serialize_parcours(parcours), "etape_ordre": etape.ordre}), 201


@etudiant_bp.post("/parcours/<int:parcours_id>/etapes/<int:ordre>/valider")
@role_requis("ETUDIANT")
@documenter_route("ETUDIANT", "Valider une étape de parcours")
def valider_etape(parcours_id: int, ordre: int):
    """Valide une étape d'un parcours (contrôle les prérequis via EtapeParcours.valider)."""
    user = get_utilisateur_courant()
    assert isinstance(user, Etudiant)
    parcours = next((p for p in user.parcours if p.id == parcours_id), None)
    if parcours is None:
        raise KnowlinkError(f"Parcours #{parcours_id} introuvable.")
    etape = next((e for e in parcours.etapes if e.ordre == ordre), None)
    if etape is None:
        raise KnowlinkError(f"Étape #{ordre} introuvable dans le parcours #{parcours_id}.")
    etape.valider()
    return jsonify({"parcours": serialize_parcours(parcours)})


@etudiant_bp.get("/mentors")
@role_requis("TOUS")
@documenter_route("TOUS", "Consulter l'annuaire des mentors")
def lister_mentors():
    """Retourne tous les mentors avec leur note moyenne et compétences validées."""
    plateforme = get_plateforme()
    return jsonify(
        {"mentors": [serialize_utilisateur(m) for m in plateforme.liste_mentors()]}
    )


@etudiant_bp.get("/transmissions")
@role_requis("TOUS")
@documenter_route("TOUS", "Consulter les transmissions")
def lister_transmissions():
    """Liste les transmissions visibles par l'utilisateur connecté."""
    plateforme = get_plateforme()
    user = get_utilisateur_courant()
    assert user is not None
    if isinstance(user, Administrateur):
        transmissions = list(plateforme.transmissions.values())
    else:
        transmissions = [
            t
            for t in plateforme.transmissions.values()
            if t.apprenant == user or t.mentor == user
        ]
    return jsonify(
        {"transmissions": [serialize_transmission(t) for t in transmissions]}
    )


@etudiant_bp.post("/transmissions")
@role_requis("ETUDIANT")
@documenter_route("ETUDIANT", "Envoyer une demande de mentorat")
def creer_transmission():
    """Crée une nouvelle demande de transmission auprès d'un mentor."""
    plateforme = get_plateforme()
    user = get_utilisateur_courant()
    assert isinstance(user, Etudiant)
    data = request.get_json(silent=True) or {}
    mentor_id = data.get("mentor_id")
    comp_id = data.get("competence_id")
    if mentor_id is None or comp_id is None:
        raise KnowlinkError("Les champs 'mentor_id' et 'competence_id' sont requis.")
    mentor = plateforme.trouver_utilisateur(int(mentor_id))
    if not isinstance(mentor, Mentor):
        raise KnowlinkError(f"Mentor #{mentor_id} introuvable.")
    comp = plateforme.trouver_competence(int(comp_id))
    if comp is None:
        raise KnowlinkError(f"Compétence #{comp_id} introuvable.")
    transmission = plateforme.creer_transmission(user, mentor, comp)
    return jsonify({"transmission": serialize_transmission(transmission)}), 201


@etudiant_bp.get("/sessions")
@role_requis("TOUS")
@documenter_route("TOUS", "Consulter ses sessions de mentorat")
def lister_sessions():
    """Liste les sessions visibles par l'utilisateur connecté."""
    plateforme = get_plateforme()
    user = get_utilisateur_courant()
    assert user is not None
    sessions = []
    for transmission in plateforme.transmissions.values():
        if (
            isinstance(user, Administrateur)
            or transmission.apprenant == user
            or transmission.mentor == user
        ):
            sessions.extend(transmission.sessions)
    return jsonify({"sessions": [serialize_session(s) for s in sessions]})


@etudiant_bp.post("/sessions/<int:session_id>/evaluer")
@role_requis("ETUDIANT")
@documenter_route("ETUDIANT", "Évaluer une session terminée")
def evaluer_session(session_id: int):
    """Permet à l'apprenant d'évaluer une session terminée."""
    user = get_utilisateur_courant()
    assert isinstance(user, Etudiant)
    sess = _trouver_session(session_id)
    if sess.transmission.apprenant != user:
        raise PermissionRefuseeError(
            "Seul l'apprenant de la transmission peut évaluer cette session."
        )
    data = request.get_json(silent=True) or {}
    note = data.get("note")
    commentaire = str(data.get("commentaire", "")).strip()
    evaluation = user.evaluer(sess, note, commentaire)
    return jsonify(
        {
            "evaluation": serialize_evaluation(evaluation),
            "session": serialize_session(sess),
            "note_moyenne_mentor": sess.transmission.mentor.note_moyenne,
        }
    ), 201
