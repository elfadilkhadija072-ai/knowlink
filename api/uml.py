"""Blueprint API d'introspection UML et de statistiques Pandas."""

from __future__ import annotations

import inspect

import pandas as pd
from flask import Blueprint, jsonify

from models.competences import Competence, CompetenceMaitrisee
from models.mentorat import Evaluation, Session, Transmission
from models.notification import Notification
from models.parcours import EtapeParcours, Parcours
from models.recommandation import (
    MoteurRecommandation,
    RecommandationCompetences,
    RecommandationReputation,
)
from models.utilisateurs import Administrateur, Etudiant, Mentor, Utilisateur
from services.plateforme import Plateforme

from .auth import documenter_route, get_plateforme, role_requis

uml_bp = Blueprint("uml", __name__, url_prefix="/api")

CLASSES_GROUPEES = [
    ("Acteurs", [Utilisateur, Administrateur, Etudiant, Mentor]),
    (
        "Entités métier",
        [
            Competence,
            CompetenceMaitrisee,
            Parcours,
            EtapeParcours,
            Transmission,
            Session,
            Evaluation,
        ],
    ),
    ("Support", [Notification, Plateforme]),
    (
        "Moteurs",
        [
            MoteurRecommandation,
            RecommandationCompetences,
            RecommandationReputation,
        ],
    ),
]

RELATIONS_UML = [
    {"source": "Administrateur", "cible": "Utilisateur", "type": "heritage", "label": "hérite"},
    {"source": "Etudiant", "cible": "Utilisateur", "type": "heritage", "label": "hérite"},
    {"source": "Mentor", "cible": "Etudiant", "type": "heritage", "label": "hérite"},
    {
        "source": "RecommandationCompetences",
        "cible": "MoteurRecommandation",
        "type": "heritage",
        "label": "hérite",
    },
    {
        "source": "RecommandationReputation",
        "cible": "MoteurRecommandation",
        "type": "heritage",
        "label": "hérite",
    },
    {
        "source": "Utilisateur",
        "cible": "Notification",
        "type": "composition",
        "cardinalite": "1 -> 0..*",
        "label": "possède",
    },
    {
        "source": "Etudiant",
        "cible": "Parcours",
        "type": "composition",
        "cardinalite": "1 -> 0..*",
        "label": "crée",
    },
    {
        "source": "Parcours",
        "cible": "EtapeParcours",
        "type": "composition",
        "cardinalite": "1 -> 1..*",
        "label": "contient",
    },
    {
        "source": "Transmission",
        "cible": "Session",
        "type": "composition",
        "cardinalite": "1 -> 0..*",
        "label": "planifie",
    },
    {
        "source": "Session",
        "cible": "Evaluation",
        "type": "composition",
        "cardinalite": "1 -> 0..*",
        "label": "reçoit",
    },
    {
        "source": "CompetenceMaitrisee",
        "cible": "Etudiant",
        "type": "association",
        "cardinalite": "0..* -> 1",
        "label": "appartient à",
    },
    {
        "source": "CompetenceMaitrisee",
        "cible": "Competence",
        "type": "association",
        "cardinalite": "0..* -> 1",
        "label": "référence",
    },
    {
        "source": "Transmission",
        "cible": "Etudiant",
        "type": "association",
        "cardinalite": "0..* -> 1",
        "label": "apprenant",
    },
    {
        "source": "Transmission",
        "cible": "Mentor",
        "type": "association",
        "cardinalite": "0..* -> 1",
        "label": "mentor",
    },
    {
        "source": "Transmission",
        "cible": "Competence",
        "type": "association",
        "cardinalite": "0..* -> 1",
        "label": "porte sur",
    },
    {
        "source": "EtapeParcours",
        "cible": "Competence",
        "type": "dependance",
        "label": "cible",
    },
    {
        "source": "MoteurRecommandation",
        "cible": "Etudiant",
        "type": "dependance",
        "label": "utilise",
    },
    {
        "source": "MoteurRecommandation",
        "cible": "Mentor",
        "type": "dependance",
        "label": "propose",
    },
]


def _visibilite(nom: str, cls_name: str) -> tuple[str, str]:
    """Détermine la visibilité UML (+, #, -) d'un membre Python."""
    mangled = f"_{cls_name}__"
    if nom.startswith(mangled):
        return "-", nom.replace(mangled, "__", 1)
    if nom.startswith("__") and not nom.endswith("__"):
        return "-", nom
    if nom.startswith("_"):
        return "#", nom
    return "+", nom


def _introspecter_classe(cls: type, groupe: str) -> dict:
    """Extrait la structure UML d'une classe par introspection Python."""
    parent = cls.__bases__[0].__name__ if cls.__bases__ and cls.__bases__[0] is not object else None
    abstraite = inspect.isabstract(cls)
    methodes_abstraites = set(getattr(cls, "__abstractmethods__", set()))

    attributs: list[dict] = []
    methodes: list[dict] = []

    for nom, valeur in cls.__dict__.items():
        if nom.startswith("__") and nom.endswith("__") and nom not in ("__init__", "__eq__", "__hash__"):
            continue
        vis, nom_affiche = _visibilite(nom, cls.__name__)
        if isinstance(valeur, property):
            attributs.append(
                {
                    "nom": nom_affiche,
                    "visibilite": "+",
                    "type": "property",
                }
            )
        elif callable(valeur) or isinstance(valeur, (staticmethod, classmethod)):
            fn = valeur.__func__ if isinstance(valeur, (staticmethod, classmethod)) else valeur
            try:
                sig = str(inspect.signature(fn))
            except (TypeError, ValueError):
                sig = "()"
            methodes.append(
                {
                    "nom": nom_affiche,
                    "visibilite": vis,
                    "signature": sig,
                    "abstraite": nom in methodes_abstraites,
                }
            )

    # Ajoute les annotations d'attributs de __init__
    init_fn = cls.__dict__.get("__init__")
    if init_fn is not None:
        try:
            sig = inspect.signature(init_fn)
            deja = {a["nom"] for a in attributs}
            for param_name in sig.parameters:
                if param_name == "self" or param_name in deja:
                    continue
                attributs.append(
                    {
                        "nom": param_name,
                        "visibilite": "+",
                        "type": "attribut",
                    }
                )
        except (TypeError, ValueError):
            pass

    return {
        "nom": cls.__name__,
        "module": cls.__module__,
        "parent": parent,
        "abstraite": abstraite,
        "groupe": groupe,
        "doc": (inspect.getdoc(cls) or "").splitlines()[0] if inspect.getdoc(cls) else "",
        "attributs": attributs,
        "methodes": methodes,
    }


@uml_bp.get("/uml")
@role_requis("TOUS")
@documenter_route("TOUS", "Visualiser l'architecture POO (UML)")
def architecture_uml():
    """Retourne les classes et relations UML obtenues par introspection."""
    classes = [
        _introspecter_classe(cls, groupe)
        for groupe, cls_list in CLASSES_GROUPEES
        for cls in cls_list
    ]
    return jsonify({"classes": classes, "relations": RELATIONS_UML})


@uml_bp.get("/statistiques")
@role_requis("TOUS")
@documenter_route("TOUS", "Consulter les statistiques de la plateforme")
def statistiques():
    """Calcule les données de graphiques via Pandas."""
    plateforme = get_plateforme()

    # 1. Notes moyennes des mentors via Plateforme.dataframe_mentors()
    df_mentors = plateforme.dataframe_mentors()
    mentors_stats = df_mentors.to_dict(orient="records")

    # 2. Répartition des compétences par catégorie
    df_comp = pd.DataFrame(
        [{"categorie": c.categorie.value} for c in plateforme.competences.values()]
    )
    competences_par_categorie = (
        df_comp["categorie"]
        .value_counts()
        .reset_index()
        .rename(columns={"categorie": "categorie", "count": "nombre"})
        .to_dict(orient="records")
        if not df_comp.empty
        else []
    )

    # 3. Répartition des transmissions par statut
    df_trans = pd.DataFrame(
        [{"statut": t.statut.value} for t in plateforme.transmissions.values()]
    )
    transmissions_par_statut = (
        df_trans["statut"]
        .value_counts()
        .reset_index()
        .rename(columns={"statut": "statut", "count": "nombre"})
        .to_dict(orient="records")
        if not df_trans.empty
        else []
    )

    return jsonify(
        {
            "mentors": mentors_stats,
            "competences_par_categorie": competences_par_categorie,
            "transmissions_par_statut": transmissions_par_statut,
        }
    )
