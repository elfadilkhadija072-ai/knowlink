"""Système de notifications utilisateur."""

from __future__ import annotations

from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from .utilisateurs import Utilisateur


class Notification:
    """Notification envoyée à un utilisateur de la plateforme."""

    def __init__(self, id: int, message: str, lue: bool = False) -> None:
        self.id = id
        self.message = message
        self.lue = lue

    def marquer_lue(self) -> None:
        """Marque la notification comme lue."""
        self.lue = True

    def envoyer(self, destinataire: Utilisateur) -> None:
        """Envoie cette notification en l'ajoutant au destinataire."""
        destinataire.ajouter_notification(self)

    def __repr__(self) -> str:
        etat = "lue" if self.lue else "non lue"
        return f"Notification(id={self.id}, message={self.message!r}, {etat})"
