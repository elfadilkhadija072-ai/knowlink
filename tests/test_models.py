"""Tests unitaires et fonctionnels des modèles KNOWLINK."""

from __future__ import annotations

import sys
from datetime import datetime
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from data.donnees_demo import charger_demo
from models.competences import Competence, CompetenceMaitrisee
from models.enums import Categorie, Niveau, NiveauEtude, Statut, TypeSession
from models.exceptions import (
    AuthentificationError,
    CapaciteMentorDepasseeError,
    KnowlinkError,
    NoteInvalideError,
    PermissionRefuseeError,
    PrerequisManquantError,
    TransitionStatutError,
)
from models.mentorat import Evaluation
from models.notification import Notification
from models.recommandation import (
    MoteurRecommandation,
    RecommandationCompetences,
    RecommandationReputation,
)
from models.utilisateurs import Administrateur, Etudiant, Mentor, Utilisateur
from services.plateforme import Plateforme


def test_utilisateur_abstrait():
    with pytest.raises(TypeError):
        Utilisateur(1, "Test", "t@est.ma", "pwd")  # type: ignore[abstract]


def test_moteur_recommandation_abstrait():
    with pytest.raises(TypeError):
        MoteurRecommandation([], 3)  # type: ignore[abstract]


def test_polymorphisme_get_role():
    admin = Administrateur(1, "Admin", "admin@est.ma", "pwd", 3)
    etudiant = Etudiant(2, "Salma", "salma@est.ma", "pwd", NiveauEtude.L2, "IA")
    mentor = Mentor(3, "Youssef", "youssef@est.ma", "pwd", NiveauEtude.M1, "IA")
    assert [u.get_role() for u in (admin, etudiant, mentor)] == [
        "ADMIN",
        "ETUDIANT",
        "MENTOR",
    ]


def test_authentification_succes_et_echec():
    etudiant = Etudiant(1, "Salma", "salma@est.ma", "secret", NiveauEtude.L2, "IA")
    assert etudiant.se_connecter("salma@est.ma", "secret") is True
    with pytest.raises(AuthentificationError):
        etudiant.se_connecter("salma@est.ma", "mauvais")


def test_encapsulation_proprietes_lecture_seule():
    mentor = Mentor(1, "Youssef", "youssef@est.ma", "secret", NiveauEtude.M1, "IA")
    with pytest.raises(AttributeError):
        mentor.id = 99  # type: ignore[misc]
    with pytest.raises(AttributeError):
        mentor.note_moyenne = 5.0  # type: ignore[misc]


def test_notification_envoi_et_lecture():
    etudiant = Etudiant(1, "Salma", "salma@est.ma", "secret", NiveauEtude.L2, "IA")
    notif = Notification(1, "Bienvenue !")
    notif.envoyer(etudiant)
    assert len(etudiant.notifications) == 1
    assert etudiant.notifications[0].lue is False
    notif.marquer_lue()
    assert etudiant.notifications[0].lue is True


def test_competence_eq_hash_et_set():
    c1 = Competence(1, "Python", Categorie.PROGRAMMATION)
    c2 = Competence(1, "Python Avancé", Categorie.PROGRAMMATION)
    c3 = Competence(2, "SQL", Categorie.DATA)
    assert c1 == c2
    assert hash(c1) == hash(c2)
    assert len({c1, c2, c3}) == 2


def test_competence_maitrisee_validation_admin_et_permission():
    admin = Administrateur(1, "Admin", "admin@est.ma", "pwd")
    etudiant = Etudiant(2, "Salma", "salma@est.ma", "pwd", NiveauEtude.L2, "IA")
    comp = Competence(1, "Python", Categorie.PROGRAMMATION)
    cm = CompetenceMaitrisee(etudiant, comp, Niveau.INTERMEDIAIRE)
    etudiant.ajouter_competence_maitrisee(cm)

    with pytest.raises(PermissionRefuseeError):
        cm.valider(etudiant)  # type: ignore[arg-type]

    admin.valider_competence(cm)
    assert cm.validee is True
    assert cm.date_obtention is not None
    assert len(admin.actions) == 1
    assert len(etudiant.notifications) == 1


def test_competence_maitrisee_monter_niveau():
    etudiant = Etudiant(1, "Salma", "salma@est.ma", "pwd", NiveauEtude.L2, "IA")
    comp = Competence(1, "Python", Categorie.PROGRAMMATION)
    cm = CompetenceMaitrisee(etudiant, comp, Niveau.AVANCE)
    assert cm.monter_niveau() == Niveau.EXPERT
    with pytest.raises(KnowlinkError):
        cm.monter_niveau()


def test_parcours_progression_et_statut_terminee():
    admin = Administrateur(1, "Admin", "admin@est.ma", "pwd")
    etudiant = Etudiant(2, "Salma", "salma@est.ma", "pwd", NiveauEtude.L2, "IA")
    c_py = Competence(1, "Python", Categorie.PROGRAMMATION)
    c_np = Competence(2, "NumPy", Categorie.DATA)
    c_np.ajouter_prerequis(c_py)
    c_ml = Competence(3, "Machine Learning", Categorie.IA)
    c_ml.ajouter_prerequis(c_np)

    parcours = etudiant.creer_parcours("IA S3")
    e1 = parcours.ajouter_etape(c_py)
    e2 = parcours.ajouter_etape(c_np)
    e3 = parcours.ajouter_etape(c_ml)
    assert parcours.progression() == 0.0

    for comp in (c_py, c_np):
        cm = CompetenceMaitrisee(etudiant, comp, Niveau.AVANCE)
        etudiant.ajouter_competence_maitrisee(cm)
        admin.valider_competence(cm)

    e1.valider()
    e2.valider()
    assert pytest.approx(parcours.progression(), rel=1e-2) == 66.67
    assert parcours.statut == Statut.EN_COURS

    e3.valider()
    assert parcours.progression() == 100.0
    assert parcours.statut == Statut.TERMINEE


def test_etape_prerequis_manquant():
    etudiant = Etudiant(1, "Salma", "salma@est.ma", "pwd", NiveauEtude.L2, "IA")
    c_py = Competence(1, "Python", Categorie.PROGRAMMATION)
    c_np = Competence(2, "NumPy", Categorie.DATA)
    c_np.ajouter_prerequis(c_py)

    parcours = etudiant.creer_parcours("Data")
    etape = parcours.ajouter_etape(c_np)
    with pytest.raises(PrerequisManquantError):
        etape.valider()


def test_workflow_transmission_session_evaluation():
    apprenant = Etudiant(1, "Salma", "salma@est.ma", "pwd", NiveauEtude.L2, "IA")
    mentor = Mentor(2, "Youssef", "youssef@est.ma", "pwd", NiveauEtude.M1, "IA")
    comp = Competence(1, "Python", Categorie.PROGRAMMATION)

    t = apprenant.envoyer_demande(mentor, comp)
    assert t.statut == Statut.EN_ATTENTE

    mentor.accepter_demande(t)
    assert t.statut == Statut.ACCEPTEE

    s = t.planifier_session(datetime(2026, 12, 20, 14, 0), 60, TypeSession.EN_LIGNE)
    assert t.statut == Statut.EN_COURS
    assert s.etat == "PLANIFIEE"

    mentor.animer_session(s)
    assert s.etat == "TERMINEE"

    ev = apprenant.evaluer(s, 4, "Très clair")
    assert ev.valider_note() is True
    assert mentor.note_moyenne == 4.0
    assert mentor.nb_evaluations == 1


def test_evaluation_note_property_et_erreur():
    ev = Evaluation(1, 5, "Parfait")
    assert ev.note == 5
    with pytest.raises(NoteInvalideError):
        ev.note = 7
    with pytest.raises(NoteInvalideError):
        Evaluation(2, 0, "Invalide")


def test_transitions_statut_et_capacite_mentor():
    e1 = Etudiant(1, "Salma", "salma@est.ma", "pwd", NiveauEtude.L2, "IA")
    e2 = Etudiant(2, "Karim", "karim@est.ma", "pwd", NiveauEtude.L2, "IA")
    mentor = Mentor(
        3, "Youssef", "youssef@est.ma", "pwd", NiveauEtude.M1, "IA", capacite_max=1
    )
    comp = Competence(1, "Python", Categorie.PROGRAMMATION)

    t1 = e1.envoyer_demande(mentor, comp)
    with pytest.raises(TransitionStatutError):
        t1.planifier_session(datetime(2026, 12, 20, 14, 0), 60, TypeSession.EN_LIGNE)

    mentor.accepter_demande(t1)
    with pytest.raises(TransitionStatutError):
        t1.accepter()

    t2 = e2.envoyer_demande(mentor, comp)
    with pytest.raises(CapaciteMentorDepasseeError):
        mentor.accepter_demande(t2)


def test_recommandation_deux_strategies():
    plateforme = Plateforme()
    charger_demo(plateforme)
    salma = plateforme.trouver_utilisateur(6)
    assert isinstance(salma, Etudiant)

    rec_comp = plateforme.recommander(salma, strategie="competences", top_n=3)
    rec_rep = plateforme.recommander(salma, strategie="reputation", top_n=3)

    assert len(rec_comp) >= 1
    assert len(rec_rep) >= 1
    assert rec_comp != rec_rep
    assert rec_comp[0].nom == "Youssef El Amrani"
    assert rec_rep[0].nom == "Amina Chraibi"


def test_plateforme_demo_et_dataframe_mentors():
    plateforme = Plateforme()
    charger_demo(plateforme)

    assert len(plateforme.utilisateurs) == 10
    assert len(plateforme.liste_mentors()) == 4
    assert len(plateforme.liste_etudiants()) == 5
    assert len(plateforme.competences) == 10
    assert len(plateforme.transmissions) == 3

    statuts = {t.statut for t in plateforme.transmissions.values()}
    assert statuts == {Statut.EN_ATTENTE, Statut.ACCEPTEE, Statut.EN_COURS}

    user = plateforme.authentifier("khadija.elfadil@knowlink.ma", "demo123")
    assert user.get_role() == "ETUDIANT"

    df = plateforme.dataframe_mentors()
    assert list(df.columns) == [
        "nom",
        "note_moyenne",
        "nb_evaluations",
        "nb_competences_validees",
    ]
    assert len(df) == 4
