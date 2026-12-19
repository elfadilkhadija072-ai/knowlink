"""Façade applicative Plateforme gérant les données en mémoire."""

from __future__ import annotations

from models.competences import Competence
from models.exceptions import AuthentificationError
from models.mentorat import Transmission
from models.recommandation import (
    MoteurRecommandation,
    RecommandationCompetences,
    RecommandationReputation,
)
from models.utilisateurs import Etudiant, Mentor, Utilisateur


class Plateforme:
    """Façade unique détenant l'état en mémoire de KNOWLINK."""

    def __init__(self) -> None:
        self.utilisateurs: dict[int, Utilisateur] = {}
        self.competences: dict[int, Competence] = {}
        self.transmissions: dict[int, Transmission] = {}

    def ajouter_utilisateur(self, utilisateur: Utilisateur) -> None:
        """Enregistre un utilisateur dans la plateforme."""
        self.utilisateurs[utilisateur.id] = utilisateur

    def ajouter_competence(self, competence: Competence) -> None:
        """Enregistre une compétence dans la plateforme."""
        self.competences[competence.id] = competence

    def authentifier(self, email: str, mdp: str) -> Utilisateur:
        """Authentifie un utilisateur par email et mot de passe."""
        email_norm = email.strip().lower()
        for utilisateur in self.utilisateurs.values():
            if utilisateur.email.lower() == email_norm:
                utilisateur.se_connecter(utilisateur.email, mdp)
                return utilisateur
        raise AuthentificationError("Aucun compte associé à cet email.")

    def trouver_utilisateur(self, id_utilisateur: int) -> Utilisateur | None:
        """Retourne l'utilisateur correspondant à l'identifiant, ou None."""
        return self.utilisateurs.get(id_utilisateur)

    def trouver_competence(self, id_competence: int) -> Competence | None:
        """Retourne la compétence correspondant à l'identifiant, ou None."""
        return self.competences.get(id_competence)

    def trouver_transmission(self, id_transmission: int) -> Transmission | None:
        """Retourne la transmission correspondant à l'identifiant, ou None."""
        return self.transmissions.get(id_transmission)

    def liste_mentors(self) -> list[Mentor]:
        """Retourne tous les mentors inscrits sur la plateforme."""
        return [u for u in self.utilisateurs.values() if isinstance(u, Mentor)]

    def liste_etudiants(self) -> list[Etudiant]:
        """Retourne tous les étudiants (hors mentors)."""
        return [
            u
            for u in self.utilisateurs.values()
            if isinstance(u, Etudiant) and not isinstance(u, Mentor)
        ]

    def creer_transmission(
        self,
        apprenant: Etudiant,
        mentor: Mentor,
        competence: Competence,
    ) -> Transmission:
        """Crée et enregistre une demande de transmission entre apprenant et mentor."""
        transmission = apprenant.envoyer_demande(mentor, competence)
        transmission.id = max(self.transmissions.keys(), default=0) + 1
        self.transmissions[transmission.id] = transmission
        return transmission

    def obtenir_moteur(
        self, strategie: str = "competences", top_n: int = 3
    ) -> MoteurRecommandation:
        """Instancie la stratégie de recommandation demandée."""
        mentors = self.liste_mentors()
        if strategie == "reputation":
            return RecommandationReputation(
                mentors=mentors, top_n=top_n, poids_note=1.0, min_evaluations=1
            )
        return RecommandationCompetences(
            mentors=mentors, top_n=top_n, poids_niveau=0.5, seuil_min=0.1
        )

    def recommander(
        self,
        etudiant: Etudiant,
        strategie: str = "competences",
        top_n: int = 3,
    ) -> list[Mentor]:
        """Retourne les mentors recommandés selon la stratégie choisie."""
        moteur = self.obtenir_moteur(strategie=strategie, top_n=top_n)
        return moteur.recommander(etudiant)

    def dataframe_mentors(self):
        """Exporte un DataFrame pandas récapitulant les mentors de la plateforme."""
        import pandas as pd

        lignes = [
            {
                "nom": mentor.nom,
                "note_moyenne": mentor.note_moyenne,
                "nb_evaluations": mentor.nb_evaluations,
                "nb_competences_validees": len(mentor.competences_validees),
            }
            for mentor in self.liste_mentors()
        ]
        return pd.DataFrame(
            lignes,
            columns=[
                "nom",
                "note_moyenne",
                "nb_evaluations",
                "nb_competences_validees",
            ],
        )
