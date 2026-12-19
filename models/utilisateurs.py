"""Hiérarchie des utilisateurs de la plateforme KNOWLINK."""

from __future__ import annotations

import hashlib
from abc import ABC, abstractmethod
from typing import TYPE_CHECKING

from .enums import NiveauEtude, Statut
from .exceptions import (
    AuthentificationError,
    CapaciteMentorDepasseeError,
    PermissionRefuseeError,
)
from .notification import Notification

if TYPE_CHECKING:
    from .competences import Competence, CompetenceMaitrisee
    from .mentorat import Evaluation, Session, Transmission
    from .parcours import Parcours


class Utilisateur(ABC):
    """Classe abstraite représentant un utilisateur KNOWLINK."""

    def __init__(self, id: int, nom: str, email: str, mot_de_passe: str) -> None:
        self._id = id
        self._nom = nom
        self._email = email
        self.__mot_de_passe = self._hasher_mot_de_passe(mot_de_passe)
        self._notifications: list[Notification] = []

    @staticmethod
    def _hasher_mot_de_passe(mot_de_passe: str) -> str:
        """Retourne l'empreinte SHA-256 d'un mot de passe."""
        return hashlib.sha256(mot_de_passe.encode("utf-8")).hexdigest()

    @property
    def id(self) -> int:
        """Identifiant unique de l'utilisateur."""
        return self._id

    @property
    def nom(self) -> str:
        """Nom complet de l'utilisateur."""
        return self._nom

    @property
    def email(self) -> str:
        """Adresse e-mail de l'utilisateur."""
        return self._email

    @property
    def notifications(self) -> list[Notification]:
        """Copie en lecture seule des notifications reçues."""
        return list(self._notifications)

    def ajouter_notification(self, notification: Notification) -> None:
        """Ajoute une notification à la liste interne de l'utilisateur."""
        self._notifications.append(notification)

    def se_connecter(self, email: str, mot_de_passe: str) -> bool:
        """Vérifie les identifiants ; lève AuthentificationError si invalides."""
        empreinte = self._hasher_mot_de_passe(mot_de_passe)
        if email != self._email or empreinte != self.__mot_de_passe:
            raise AuthentificationError("Email ou mot de passe incorrect.")
        return True

    @abstractmethod
    def get_role(self) -> str:
        """Retourne le rôle de l'utilisateur."""

    def __eq__(self, other: object) -> bool:
        if not isinstance(other, Utilisateur):
            return NotImplemented
        return self._id == other._id

    def __hash__(self) -> int:
        return hash(self._id)

    def __repr__(self) -> str:
        return f"{self.__class__.__name__}(id={self._id}, nom={self._nom!r}, role={self.get_role()!r})"


class Administrateur(Utilisateur):
    """Administrateur chargé de valider les compétences et modérer les contenus."""

    def __init__(
        self,
        id: int,
        nom: str,
        email: str,
        mot_de_passe: str,
        niveau_acces: int = 1,
    ) -> None:
        super().__init__(id, nom, email, mot_de_passe)
        self.niveau_acces = niveau_acces
        self.actions: list[str] = []

    def valider_competence(self, competence_maitrisee: CompetenceMaitrisee) -> None:
        """Valide une compétence maîtrisée, journalise l'action et notifie l'étudiant."""
        competence_maitrisee.valider(self)
        nom_comp = competence_maitrisee.competence.nom
        etudiant = competence_maitrisee.etudiant
        action = f"Validation de la compétence '{nom_comp}' pour {etudiant.nom}"
        self.actions.append(action)
        notif = Notification(
            id=len(etudiant.notifications) + 1,
            message=f"Votre compétence '{nom_comp}' a été validée par {self.nom}.",
        )
        notif.envoyer(etudiant)

    def moderer(self, contenu: str) -> None:
        """Modère un contenu et journalise l'action."""
        self.actions.append(f"Modération : {contenu}")

    def get_role(self) -> str:
        """Retourne le rôle administrateur."""
        return "ADMIN"


class Etudiant(Utilisateur):
    """Étudiant pouvant créer des parcours, demander du mentorat et évaluer."""

    def __init__(
        self,
        id: int,
        nom: str,
        email: str,
        mot_de_passe: str,
        niveau: NiveauEtude,
        filiere: str,
        objectifs: list[str] | None = None,
    ) -> None:
        super().__init__(id, nom, email, mot_de_passe)
        self.niveau = niveau
        self.filiere = filiere
        self.objectifs: list[str] = list(objectifs) if objectifs else []
        self.parcours: list[Parcours] = []
        self.competences_maitrisees: list[CompetenceMaitrisee] = []

    def creer_parcours(self, titre: str) -> Parcours:
        """Crée un parcours d'apprentissage et l'ajoute à la liste de l'étudiant."""
        from .parcours import Parcours

        nouveau_parcours = Parcours(
            id=len(self.parcours) + 1,
            titre=titre,
            etudiant=self,
        )
        self.parcours.append(nouveau_parcours)
        return nouveau_parcours

    def ajouter_competence_maitrisee(
        self, competence_maitrisee: CompetenceMaitrisee
    ) -> None:
        """Ajoute une compétence maîtrisée à l'étudiant."""
        if competence_maitrisee not in self.competences_maitrisees:
            self.competences_maitrisees.append(competence_maitrisee)

    @property
    def competences_validees(self) -> list[CompetenceMaitrisee]:
        """Retourne la liste des compétences maîtrisées validées par un administrateur."""
        return [cm for cm in self.competences_maitrisees if cm.validee]

    def envoyer_demande(
        self, mentor: Mentor, competence: Competence
    ) -> Transmission:
        """Crée une demande de transmission vers un mentor et le notifie."""
        from .mentorat import Transmission

        transmission = Transmission(
            id=len(mentor.notifications) + 1,
            apprenant=self,
            mentor=mentor,
            competence=competence,
        )
        notif = Notification(
            id=len(mentor.notifications) + 1,
            message=(
                f"{self.nom} vous a envoyé une demande de mentorat "
                f"pour '{competence.nom}'."
            ),
        )
        notif.envoyer(mentor)
        return transmission

    def evaluer(self, session: Session, note: int, commentaire: str = "") -> Evaluation:
        """Évalue une session si l'étudiant est l'apprenant de sa transmission."""
        from .mentorat import Evaluation

        if session.transmission.apprenant != self:
            raise PermissionRefuseeError(
                "Seul l'apprenant de la transmission peut évaluer cette session."
            )
        evaluation = Evaluation(
            id=len(session.evaluations) + 1,
            note=note,
            commentaire=commentaire,
        )
        session.ajouter_evaluation(evaluation)
        mentor = session.transmission.mentor
        mentor.recalculer_note_moyenne(evaluation.note)
        return evaluation

    def get_role(self) -> str:
        """Retourne le rôle étudiant."""
        return "ETUDIANT"


class Mentor(Etudiant):
    """Étudiant expérimenté pouvant accompagner des apprenants et animer des sessions."""

    def __init__(
        self,
        id: int,
        nom: str,
        email: str,
        mot_de_passe: str,
        niveau: NiveauEtude,
        filiere: str,
        objectifs: list[str] | None = None,
        disponibilites: list[str] | None = None,
        capacite_max: int = 3,
    ) -> None:
        super().__init__(id, nom, email, mot_de_passe, niveau, filiere, objectifs)
        self.disponibilites: list[str] = list(disponibilites) if disponibilites else []
        self._note_moyenne: float = 0.0
        self._notes_recues: list[float] = []
        self.capacite_max = capacite_max
        self._transmissions_actives: list[Transmission] = []

    @property
    def note_moyenne(self) -> float:
        """Note moyenne calculée à partir des évaluations reçues."""
        return self._note_moyenne

    @property
    def nb_evaluations(self) -> int:
        """Nombre d'évaluations reçues par le mentor."""
        return len(self._notes_recues)

    def recalculer_note_moyenne(self, nouvelle_note: float | None = None) -> float:
        """Met à jour et retourne la note moyenne à partir des notes reçues."""
        if nouvelle_note is not None:
            self._notes_recues.append(float(nouvelle_note))
        if self._notes_recues:
            self._note_moyenne = round(sum(self._notes_recues) / len(self._notes_recues), 2)
        else:
            self._note_moyenne = 0.0
        return self._note_moyenne

    def accepter_demande(self, transmission: Transmission) -> None:
        """Accepte une demande de transmission si la capacité maximale n'est pas atteinte."""
        actives = [
            t
            for t in self._transmissions_actives
            if t.statut in (Statut.ACCEPTEE, Statut.EN_COURS)
        ]
        if len(actives) >= self.capacite_max:
            raise CapaciteMentorDepasseeError(
                f"Le mentor {self.nom} a atteint sa capacité maximale ({self.capacite_max})."
            )
        transmission.accepter()
        if transmission not in self._transmissions_actives:
            self._transmissions_actives.append(transmission)

    def animer_session(self, session: Session) -> None:
        """Démarre puis termine une session de mentorat."""
        session.demarrer()
        session.terminer()

    def get_role(self) -> str:
        """Retourne le rôle mentor (redéfinition polymorphe de Etudiant)."""
        return "MENTOR"
