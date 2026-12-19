"""Gestion des transmissions, sessions de mentorat et évaluations."""

from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING

from .competences import Competence
from .enums import Statut, TypeSession
from .exceptions import KnowlinkError, NoteInvalideError, TransitionStatutError
from .notification import Notification

if TYPE_CHECKING:
    from .utilisateurs import Etudiant, Mentor


class Evaluation:
    """Évaluation laissée par un apprenant à l'issue d'une session terminée."""

    def __init__(
        self,
        id: int,
        note: int,
        commentaire: str = "",
        date: datetime | None = None,
    ) -> None:
        self.id = id
        self._note: int = 0
        self.note = note
        self.commentaire = commentaire
        self.date: datetime = date if date is not None else datetime.now()

    @property
    def note(self) -> int:
        """Note attribuée entre 1 et 5."""
        return self._note

    @note.setter
    def note(self, valeur: int) -> None:
        if isinstance(valeur, bool) or not isinstance(valeur, int) or not (1 <= valeur <= 5):
            raise NoteInvalideError(
                f"La note doit être un entier compris entre 1 et 5 (reçu : {valeur!r})."
            )
        self._note = valeur

    def valider_note(self) -> bool:
        """Vérifie que la note actuelle est comprise entre 1 et 5."""
        return isinstance(self._note, int) and 1 <= self._note <= 5

    def __repr__(self) -> str:
        return f"Evaluation(id={self.id}, note={self._note}/5, commentaire={self.commentaire!r})"


class Session:
    """Session de mentorat planifiée dans le cadre d'une transmission."""

    def __init__(
        self,
        id: int,
        transmission: Transmission,
        date_heure: datetime,
        duree_min: int,
        type: TypeSession,
    ) -> None:
        if duree_min <= 0:
            raise ValueError("La durée d'une session doit être strictement positive.")
        self.id = id
        self.transmission = transmission
        self.date_heure = date_heure
        self.duree_min = duree_min
        self.type = type
        self._etat: str = "PLANIFIEE"
        self.evaluations: list[Evaluation] = []

    @property
    def etat(self) -> str:
        """État interne de la session (PLANIFIEE, EN_COURS, TERMINEE)."""
        return self._etat

    def demarrer(self) -> None:
        """Démarre la session (PLANIFIEE -> EN_COURS)."""
        if self._etat != "PLANIFIEE":
            raise TransitionStatutError(
                f"Impossible de démarrer une session dans l'état {self._etat}."
            )
        self._etat = "EN_COURS"

    def terminer(self) -> None:
        """Termine la session (EN_COURS -> TERMINEE)."""
        if self._etat != "EN_COURS":
            raise TransitionStatutError(
                f"Impossible de terminer une session dans l'état {self._etat}."
            )
        self._etat = "TERMINEE"

    def ajouter_evaluation(self, evaluation: Evaluation) -> None:
        """Ajoute une évaluation uniquement si la session est terminée."""
        if self._etat != "TERMINEE":
            raise TransitionStatutError(
                "Une évaluation n'est possible que sur une session TERMINEE."
            )
        self.evaluations.append(evaluation)

    def __repr__(self) -> str:
        return (
            f"Session(id={self.id}, type={self.type.value}, "
            f"duree_min={self.duree_min}, etat={self._etat})"
        )


class Transmission:
    """Demande et suivi de mentorat entre un apprenant et un mentor sur une compétence."""

    def __init__(
        self,
        id: int,
        apprenant: Etudiant,
        mentor: Mentor,
        competence: Competence,
        statut: Statut = Statut.EN_ATTENTE,
    ) -> None:
        if apprenant == mentor:
            raise KnowlinkError("Le mentor ne peut pas être l'apprenant lui-même.")
        self.id = id
        self.apprenant = apprenant
        self.mentor = mentor
        self.competence = competence
        self.statut = statut
        self.sessions: list[Session] = []

    def accepter(self) -> None:
        """Accepte la transmission (EN_ATTENTE -> ACCEPTEE) et notifie l'apprenant."""
        if self.statut != Statut.EN_ATTENTE:
            raise TransitionStatutError(
                f"Impossible d'accepter une transmission au statut {self.statut.value}."
            )
        self.statut = Statut.ACCEPTEE
        notif = Notification(
            id=len(self.apprenant.notifications) + 1,
            message=(
                f"Votre demande de mentorat pour '{self.competence.nom}' "
                f"a été acceptée par {self.mentor.nom}."
            ),
        )
        notif.envoyer(self.apprenant)

    def planifier_session(
        self,
        date_heure: datetime,
        duree_min: int,
        type: TypeSession,
    ) -> Session:
        """Planifie une nouvelle session si la transmission est ACCEPTEE ou EN_COURS."""
        if self.statut not in (Statut.ACCEPTEE, Statut.EN_COURS):
            raise TransitionStatutError(
                f"Impossible de planifier une session au statut {self.statut.value}."
            )
        self.statut = Statut.EN_COURS
        session = Session(
            id=len(self.sessions) + 1,
            transmission=self,
            date_heure=date_heure,
            duree_min=duree_min,
            type=type,
        )
        self.sessions.append(session)
        return session

    def __repr__(self) -> str:
        return (
            f"Transmission(id={self.id}, apprenant={self.apprenant.nom!r}, "
            f"mentor={self.mentor.nom!r}, competence={self.competence.nom!r}, "
            f"statut={self.statut.value})"
        )
