"""Jeu de données de démonstration reproductible pour KNOWLINK."""

from __future__ import annotations

import random
from datetime import datetime

from models.competences import Competence, CompetenceMaitrisee
from models.enums import Categorie, Niveau, NiveauEtude, TypeSession
from models.notification import Notification
from models.utilisateurs import Administrateur, Etudiant, Mentor
from services.plateforme import Plateforme


def charger_demo(plateforme: Plateforme) -> None:
    """Peuple la plateforme avec des données réalistes et reproductibles."""
    rng = random.Random(42)

    # 1. Administrateur
    admin = Administrateur(1, "Pr. Benali", "admin@knowlink.ma", "demo123", niveau_acces=3)
    plateforme.ajouter_utilisateur(admin)

    # 2. Mentors (4)
    youssef = Mentor(
        2,
        "Youssef El Amrani",
        "youssef@knowlink.ma",
        "demo123",
        NiveauEtude.M1,
        "IA",
        objectifs=["Deep Learning"],
        disponibilites=["Lundi 14h-16h", "Mercredi 10h-12h"],
        capacite_max=3,
    )
    amina = Mentor(
        3,
        "Amina Chraibi",
        "amina@knowlink.ma",
        "demo123",
        NiveauEtude.M2,
        "Data Science",
        objectifs=["Communication"],
        disponibilites=["Mardi 15h-17h", "Jeudi 14h-16h"],
        capacite_max=3,
    )
    omar = Mentor(
        4,
        "Omar Tazi",
        "omar@knowlink.ma",
        "demo123",
        NiveauEtude.L3,
        "Génie Logiciel",
        objectifs=["Machine Learning"],
        disponibilites=["Vendredi 10h-12h"],
        capacite_max=2,
    )
    lina = Mentor(
        5,
        "Lina Berrada",
        "lina@knowlink.ma",
        "demo123",
        NiveauEtude.M1,
        "IA & Langues",
        objectifs=["Deep Learning"],
        disponibilites=["Jeudi 09h-11h", "Samedi 10h-12h"],
        capacite_max=3,
    )
    for mentor in (youssef, amina, omar, lina):
        plateforme.ajouter_utilisateur(mentor)

    # 3. Étudiants (5)
    salma = Etudiant(
        6,
        "Khadija El Fadil",
        "khadija.elfadil@knowlink.ma",
        "demo123",
        NiveauEtude.L2,
        "IA",
        objectifs=["Python", "Machine Learning"],
    )
    karim = Etudiant(
        7,
        "Karim Alaoui",
        "karim@knowlink.ma",
        "demo123",
        NiveauEtude.L2,
        "Data",
        objectifs=["SQL", "Pandas"],
    )
    nadia = Etudiant(
        8,
        "Nadia Fassi",
        "nadia@knowlink.ma",
        "demo123",
        NiveauEtude.L3,
        "IA",
        objectifs=["Deep Learning", "Anglais technique"],
    )
    mehdi = Etudiant(
        9,
        "Mehdi Kabbaj",
        "mehdi@knowlink.ma",
        "demo123",
        NiveauEtude.L1,
        "Informatique",
        objectifs=["Python", "Flask"],
    )
    sara = Etudiant(
        10,
        "Sara Mansouri",
        "sara@knowlink.ma",
        "demo123",
        NiveauEtude.L2,
        "Data",
        objectifs=["Statistiques", "Communication"],
    )
    for etudiant in (salma, karim, nadia, mehdi, sara):
        plateforme.ajouter_utilisateur(etudiant)

    # 4. Compétences (10) réparties dans toutes les catégories avec prérequis
    c_python = Competence(1, "Python", Categorie.PROGRAMMATION)
    c_flask = Competence(2, "Flask", Categorie.PROGRAMMATION)
    c_numpy = Competence(3, "NumPy", Categorie.DATA)
    c_pandas = Competence(4, "Pandas", Categorie.DATA)
    c_sql = Competence(5, "SQL", Categorie.DATA)
    c_ml = Competence(6, "Machine Learning", Categorie.IA)
    c_dl = Competence(7, "Deep Learning", Categorie.IA)
    c_algebre = Competence(8, "Algèbre linéaire", Categorie.MATHS)
    c_stats = Competence(9, "Statistiques", Categorie.MATHS)
    c_anglais = Competence(10, "Anglais technique", Categorie.LANGUES)

    c_flask.ajouter_prerequis(c_python)
    c_numpy.ajouter_prerequis(c_python)
    c_pandas.ajouter_prerequis(c_python)
    c_ml.ajouter_prerequis(c_numpy)
    c_ml.ajouter_prerequis(c_algebre)
    c_dl.ajouter_prerequis(c_ml)
    c_stats.ajouter_prerequis(c_algebre)

    for comp in (
        c_python,
        c_flask,
        c_numpy,
        c_pandas,
        c_sql,
        c_ml,
        c_dl,
        c_algebre,
        c_stats,
        c_anglais,
    ):
        plateforme.ajouter_competence(comp)

    # 5. Compétences maîtrisées (validées et en attente de validation)
    attributions = [
        (youssef, c_python, Niveau.EXPERT, True),
        (youssef, c_numpy, Niveau.EXPERT, True),
        (youssef, c_ml, Niveau.EXPERT, True),
        (youssef, c_algebre, Niveau.AVANCE, True),
        (amina, c_sql, Niveau.EXPERT, True),
        (amina, c_pandas, Niveau.EXPERT, True),
        (amina, c_stats, Niveau.AVANCE, True),
        (omar, c_python, Niveau.AVANCE, True),
        (omar, c_flask, Niveau.INTERMEDIAIRE, True),
        (lina, c_anglais, Niveau.EXPERT, True),
        (lina, c_ml, Niveau.INTERMEDIAIRE, True),
        (lina, c_dl, Niveau.INTERMEDIAIRE, False),  # En attente d'admin
        (salma, c_python, Niveau.INTERMEDIAIRE, True),
        (salma, c_algebre, Niveau.INTERMEDIAIRE, True),
        (karim, c_python, Niveau.DEBUTANT, True),
        (mehdi, c_sql, Niveau.DEBUTANT, False),  # En attente d'admin
    ]
    for etu, comp, niv, validee in attributions:
        cm = CompetenceMaitrisee(etu, comp, niv)
        etu.ajouter_competence_maitrisee(cm)
        if validee:
            admin.valider_competence(cm)

    # 6. Parcours d'apprentissage (2)
    p_salma = salma.creer_parcours("Parcours IA S3")
    etape_s1 = p_salma.ajouter_etape(c_python, 1)
    p_salma.ajouter_etape(c_numpy, 2)
    p_salma.ajouter_etape(c_ml, 3)
    etape_s1.valider()

    p_karim = karim.creer_parcours("Parcours Data S3")
    etape_k1 = p_karim.ajouter_etape(c_python, 1)
    p_karim.ajouter_etape(c_pandas, 2)
    p_karim.ajouter_etape(c_sql, 3)
    etape_k1.valider()

    # 7. Transmissions (3) à différents statuts + sessions terminées et évaluations
    t1 = plateforme.creer_transmission(salma, youssef, c_ml)  # EN_COURS
    youssef.accepter_demande(t1)
    s1 = t1.planifier_session(datetime(2026, 12, 10, 14, 0), 90, TypeSession.PRESENTIEL)
    youssef.animer_session(s1)
    salma.evaluer(s1, 4, "Explications très claires sur la régression.")
    s2 = t1.planifier_session(datetime(2026, 12, 14, 15, 0), 60, TypeSession.EN_LIGNE)
    youssef.animer_session(s2)
    salma.evaluer(s2, 5, "Excellent atelier pratique avec NumPy !")

    t2 = plateforme.creer_transmission(karim, amina, c_pandas)  # ACCEPTEE
    amina.accepter_demande(t2)

    t3 = plateforme.creer_transmission(nadia, lina, c_anglais)  # EN_ATTENTE

    # Évaluations historiques reproductibles pour alimenter le moteur Réputation
    amina.recalculer_note_moyenne(5)
    amina.recalculer_note_moyenne(5)
    lina.recalculer_note_moyenne(rng.choice([4, 5]))

    # 8. Notifications supplémentaires de bienvenue
    for idx, user in enumerate((salma, karim, youssef, amina), start=1):
        notif = Notification(
            id=len(user.notifications) + idx,
            message="Bienvenue sur KNOWLINK ! Pensez à consulter vos recommandations.",
        )
        notif.envoyer(user)

    # Silence unused variable warning for t3
    _ = t3
