"""Exceptions personnalisées de la plateforme KNOWLINK."""


class KnowlinkError(Exception):
    """Classe de base pour toutes les exceptions métier KNOWLINK."""


class AuthentificationError(KnowlinkError):
    """Levée lorsque les identifiants de connexion sont invalides."""


class PermissionRefuseeError(KnowlinkError):
    """Levée lorsqu'un utilisateur tente une action non autorisée."""


class CapaciteMentorDepasseeError(KnowlinkError):
    """Levée lorsqu'un mentor atteint sa capacité maximale de transmissions actives."""


class NoteInvalideError(KnowlinkError):
    """Levée lorsqu'une note d'évaluation est hors de l'intervalle autorisé."""


class PrerequisManquantError(KnowlinkError):
    """Levée lorsqu'un prérequis de compétence n'est pas satisfait."""


class TransitionStatutError(KnowlinkError):
    """Levée lorsqu'une transition de statut est invalide."""
