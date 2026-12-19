"""Parcours d'apprentissage et étapes associées."""

from __future__ import annotations

from typing import TYPE_CHECKING

from .competences import Competence
from .enums import Statut
from .exceptions import PrerequisManquantError

if TYPE_CHECKING:
    from .utilisateurs import Etudiant


class EtapeParcours:
    """Étape d'un parcours ciblant une compétence précise."""

    def __init__(
        self,
        ordre: int,
        competence_cible: Competence,
        parcours: Parcours,
        validee: bool = False,
    ) -> None:
        self.ordre = ordre
        self.competence_cible = competence_cible
        self.parcours = parcours
        self.validee = validee

    def valider(self) -> None:
        """Valide l'étape si tous les prérequis de la compétence cible sont validés."""
        validees = {
            cm.competence for cm in self.parcours.etudiant.competences_validees
        }
        manquants = [
            req for req in self.competence_cible.prerequis() if req not in validees
        ]
        if manquants:
            noms = ", ".join(req.nom for req in manquants)
            raise PrerequisManquantError(
                f"Prérequis manquant(s) pour '{self.competence_cible.nom}' : {noms}."
            )
        self.validee = True
        self.parcours.mettre_a_jour_statut()

    def est_atteinte(self) -> bool:
        """Indique si l'étape a été validée."""
        return self.validee

    def __repr__(self) -> str:
        etat = "atteinte" if self.validee else "en cours"
        return (
            f"EtapeParcours(ordre={self.ordre}, cible={self.competence_cible.nom!r}, {etat})"
        )


class Parcours:
    """Parcours d'apprentissage composé de plusieurs étapes."""

    def __init__(
        self,
        id: int,
        titre: str,
        etudiant: Etudiant,
        statut: Statut = Statut.EN_COURS,
    ) -> None:
        self.id = id
        self.titre = titre
        self.etudiant = etudiant
        self.statut = statut
        self.etapes: list[EtapeParcours] = []

    def ajouter_etape(
        self, competence_cible: Competence, ordre: int | None = None
    ) -> EtapeParcours:
        """Ajoute une étape au parcours et retourne l'étape créée."""
        if ordre is None:
            ordre = len(self.etapes) + 1
        etape = EtapeParcours(
            ordre=ordre,
            competence_cible=competence_cible,
            parcours=self,
        )
        self.etapes.append(etape)
        self.etapes.sort(key=lambda e: e.ordre)
        return etape

    def progression(self) -> float:
        """Retourne le pourcentage d'étapes validées entre 0 et 100."""
        if not self.etapes:
            return 0.0
        nb_validees = sum(1 for etape in self.etapes if etape.est_atteinte())
        return (nb_validees / len(self.etapes)) * 100.0

    def mettre_a_jour_statut(self) -> None:
        """Passe le statut à TERMINEE lorsque toutes les étapes sont validées."""
        if self.etapes and all(etape.est_atteinte() for etape in self.etapes):
            self.statut = Statut.TERMINEE

    def __repr__(self) -> str:
        return (
            f"Parcours(id={self.id}, titre={self.titre!r}, "
            f"statut={self.statut.value}, progression={self.progression():.1f}%)"
        )
