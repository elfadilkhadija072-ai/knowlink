"""Gestion des compétences et de leur maîtrise par les étudiants."""

from __future__ import annotations

from datetime import date
from typing import TYPE_CHECKING

from .enums import Categorie, Niveau
from .exceptions import KnowlinkError, PermissionRefuseeError

if TYPE_CHECKING:
    from .utilisateurs import Administrateur, Etudiant


class Competence:
    """Représente une compétence académique ou technique."""

    def __init__(self, id: int, nom: str, categorie: Categorie) -> None:
        self.id = id
        self.nom = nom
        self.categorie = categorie
        self._prerequis: list[Competence] = []

    def prerequis(self) -> list[Competence]:
        """Retourne la liste des compétences prérequises."""
        return list(self._prerequis)

    def ajouter_prerequis(self, competence: Competence) -> None:
        """Ajoute une compétence prérequise si elle n'est pas déjà présente."""
        if competence == self:
            return
        if competence not in self._prerequis:
            self._prerequis.append(competence)

    def __eq__(self, other: object) -> bool:
        if not isinstance(other, Competence):
            return NotImplemented
        return self.id == other.id

    def __hash__(self) -> int:
        return hash(self.id)

    def __repr__(self) -> str:
        return f"Competence(id={self.id}, nom={self.nom!r}, categorie={self.categorie.value})"


class CompetenceMaitrisee:
    """Association entre un étudiant et une compétence qu'il maîtrise."""

    def __init__(
        self,
        etudiant: Etudiant,
        competence: Competence,
        niveau: Niveau,
        validee: bool = False,
        date_obtention: date | None = None,
    ) -> None:
        self.etudiant = etudiant
        self.competence = competence
        self.niveau = niveau
        self.validee = validee
        self.date_obtention = date_obtention

    def valider(self, admin: Administrateur) -> None:
        """Valide la compétence si l'utilisateur est un administrateur."""
        from .utilisateurs import Administrateur

        if not isinstance(admin, Administrateur):
            raise PermissionRefuseeError(
                "Seul un administrateur peut valider une compétence maîtrisée."
            )
        self.validee = True
        self.date_obtention = date.today()

    def monter_niveau(self) -> Niveau:
        """Fait passer la compétence au niveau supérieur."""
        if self.niveau == Niveau.EXPERT:
            raise KnowlinkError(
                f"La compétence '{self.competence.nom}' est déjà au niveau EXPERT."
            )
        self.niveau = Niveau(self.niveau + 1)
        return self.niveau

    def __repr__(self) -> str:
        statut = "validée" if self.validee else "en attente"
        return (
            f"CompetenceMaitrisee({self.etudiant.nom}, {self.competence.nom}, "
            f"{self.niveau.name}, {statut})"
        )
