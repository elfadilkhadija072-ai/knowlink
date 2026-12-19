"""Moteurs de recommandation de mentors (patron Strategy)."""

from __future__ import annotations

from abc import ABC, abstractmethod
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from .competences import CompetenceMaitrisee
    from .utilisateurs import Etudiant, Mentor


class MoteurRecommandation(ABC):
    """Classe abstraite définissant la stratégie de recommandation de mentors."""

    def __init__(self, mentors: list[Mentor], top_n: int = 3) -> None:
        self._mentors = list(mentors)
        self._top_n = top_n

    @abstractmethod
    def recommander(self, etudiant: Etudiant) -> list[Mentor]:
        """Retourne les top_n mentors recommandés pour un étudiant."""

    @abstractmethod
    def score(self, e: Etudiant, m: Mentor) -> float:
        """Calcule le score de compatibilité entre un étudiant et un mentor."""


class RecommandationCompetences(MoteurRecommandation):
    """Recommande les mentors selon la correspondance et le niveau de compétences."""

    def __init__(
        self,
        mentors: list[Mentor],
        top_n: int = 3,
        poids_niveau: float = 0.5,
        seuil_min: float = 0.1,
    ) -> None:
        super().__init__(mentors, top_n)
        self.__poids_niveau = poids_niveau
        self.__seuil_min = seuil_min

    def _cibles_etudiant(self, etudiant: Etudiant) -> set[str]:
        """Extrait l'ensemble normalisé des objectifs et compétences cibles."""
        cibles = {obj.strip().lower() for obj in etudiant.objectifs if obj.strip()}
        for parcours in etudiant.parcours:
            for etape in parcours.etapes:
                cibles.add(etape.competence_cible.nom.strip().lower())
        return cibles

    def score(self, e: Etudiant, m: Mentor) -> float:
        """Combine le recouvrement des compétences cibles et le niveau validé du mentor."""
        if e == m:
            return 0.0
        cibles = self._cibles_etudiant(e)
        if not cibles:
            return 0.0
        correspondances: list[CompetenceMaitrisee] = [
            cm
            for cm in m.competences_validees
            if cm.competence.nom.strip().lower() in cibles
        ]
        if not correspondances:
            return 0.0
        recouvrement = len(correspondances) / len(cibles)
        niveau_moyen = sum(int(cm.niveau) for cm in correspondances) / len(
            correspondances
        )
        return round(recouvrement + self.__poids_niveau * (niveau_moyen / 4.0), 4)

    def recommander(self, etudiant: Etudiant) -> list[Mentor]:
        """Filtre sous seuil_min, exclut l'étudiant lui-même et retourne les top_n."""
        candidats: list[tuple[float, Mentor]] = []
        for mentor in self._mentors:
            if mentor == etudiant:
                continue
            val = self.score(etudiant, mentor)
            if val >= self.__seuil_min:
                candidats.append((val, mentor))
        candidats.sort(key=lambda pair: pair[0], reverse=True)
        return [mentor for _, mentor in candidats[: self._top_n]]


class RecommandationReputation(MoteurRecommandation):
    """Recommande les mentors selon leur note moyenne et leur nombre d'évaluations."""

    def __init__(
        self,
        mentors: list[Mentor],
        top_n: int = 3,
        poids_note: float = 1.0,
        min_evaluations: int = 1,
    ) -> None:
        super().__init__(mentors, top_n)
        self.__poids_note = poids_note
        self.__min_evaluations = min_evaluations

    def score(self, e: Etudiant, m: Mentor) -> float:
        """Retourne la note moyenne pondérée si le mentor a assez d'évaluations."""
        if e == m or m.nb_evaluations < self.__min_evaluations:
            return 0.0
        return round(m.note_moyenne * self.__poids_note, 4)

    def recommander(self, etudiant: Etudiant) -> list[Mentor]:
        """Ignore les mentors sous min_evaluations, trie et retourne les top_n."""
        candidats: list[tuple[float, Mentor]] = []
        for mentor in self._mentors:
            if mentor == etudiant or mentor.nb_evaluations < self.__min_evaluations:
                continue
            val = self.score(etudiant, mentor)
            candidats.append((val, mentor))
        candidats.sort(key=lambda pair: pair[0], reverse=True)
        return [mentor for _, mentor in candidats[: self._top_n]]
