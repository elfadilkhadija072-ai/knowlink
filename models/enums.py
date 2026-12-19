"""Énumérations métier de la plateforme KNOWLINK."""

from enum import Enum, IntEnum


class NiveauEtude(Enum):
    """Niveau universitaire d'un étudiant."""

    L1 = "L1"
    L2 = "L2"
    L3 = "L3"
    M1 = "M1"
    M2 = "M2"


class Niveau(IntEnum):
    """Niveau de maîtrise d'une compétence (1 à 4, comparable numériquement)."""

    DEBUTANT = 1
    INTERMEDIAIRE = 2
    AVANCE = 3
    EXPERT = 4


class Categorie(Enum):
    """Catégorie thématique d'une compétence."""

    PROGRAMMATION = "PROGRAMMATION"
    DATA = "DATA"
    IA = "IA"
    MATHS = "MATHS"
    LANGUES = "LANGUES"
    SOFT_SKILLS = "SOFT_SKILLS"


class TypeSession(Enum):
    """Modalité d'une session de mentorat."""

    PRESENTIEL = "PRESENTIEL"
    EN_LIGNE = "EN_LIGNE"


class Statut(Enum):
    """Statut d'une transmission ou d'une session."""

    EN_ATTENTE = "EN_ATTENTE"
    ACCEPTEE = "ACCEPTEE"
    REFUSEE = "REFUSEE"
    EN_COURS = "EN_COURS"
    TERMINEE = "TERMINEE"
