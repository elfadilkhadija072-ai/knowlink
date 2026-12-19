# Mentora (KNOWLINK) — Plateforme de mentorat académique

Application web complète reposant sur une architecture orientée objet Python (`models/`, `services/`, `data/`) exposée via une API REST **Flask** et une interface **React 18 + Vite + Tailwind CSS**.

---

## 1. Installation

- **Python 3.10+**
- **Node.js 18+** (et `npm`)

```powershell
# Dépendances Python
pip install -r requirements.txt

# Dépendances et build du frontend (ou double-cliquer sur build.bat sous Windows)
cd frontend
npm install
npm run build
cd ..
```

---

## 2. Lancement

### Mode démonstration (un seul terminal, sans `npm`)
```powershell
python app.py
```
Ouvrez **http://127.0.0.1:5000** dans votre navigateur. Flask sert à la fois l'API `/api` et le build React (`frontend/dist`) avec fallback SPA sur toutes les routes non-`/api`.

### Mode développement (deux terminaux)
```powershell
# Terminal 1 — Backend Flask
python app.py

# Terminal 2 — Frontend Vite avec rechargement à chaud (proxy vers :5000)
cd frontend
npm run dev
```
Ouvrez **http://localhost:5173**.

---

## 3. Comptes de démonstration

Mot de passe commun : **`demo123`**

| Rôle | Nom | Email |
| :--- | :--- | :--- |
| **Étudiant** | Khadija El Fadil | `khadija.elfadil@knowlink.ma` |
| **Mentor** | Youssef El Amrani | `youssef@knowlink.ma` |
| **Mentor** | Amina Chraibi | `amina@knowlink.ma` |
| **Mentor** | Omar Tazi | `omar@knowlink.ma` |
| **Mentor** | Lina Berrada | `lina@knowlink.ma` |
| **Admin** | Pr. Benali | `admin@knowlink.ma` |

---

## 4. Scénario de démonstration en 6 étapes

1. **Connexion étudiante** (`khadija.elfadil@knowlink.ma`) : visualiser le tableau de bord, les statistiques et les mentors recommandés.
2. **Demande de mentorat** : cliquer sur **« + Nouvelle demande »** (ou sur **« Demander »** d'une `MentorCard`), choisir une compétence et envoyer.
3. **Connexion mentor** (`youssef@knowlink.ma`) : ouvrir **« Demandes reçues »** (`/transmissions`), cliquer sur **« Accepter »**, puis **« Planifier »** une session.
4. **Animation de la session** : dans **« Mes sessions »** (`/sessions`), cliquer sur **« Démarrer »** puis **« Terminer »**.
5. **Évaluation étudiante** : se reconnecter en tant que **Khadija El Fadil**, ouvrir **« Mes sessions »** → onglet **« Terminées »** → **« Évaluer »** (note 1 à 5 + commentaire).
6. **Validation & supervision admin** (`admin@knowlink.ma`) : ouvrir **« Compétences à valider »** (`/admin/competences`) → **« Valider »**, puis consulter **« Routes Flask »** (`/routes`), **« Statistiques »** (`/statistiques`) et **« Classes UML »** (`/uml`).

---

## 5. Correspondance des cas d'utilisation

| Cas d'utilisation | Route Flask | Méthode POO | Page / bouton React |
| :--- | :--- | :--- | :--- |
| S'authentifier | `POST /api/auth/login` | `Plateforme.authentifier()` | `/login` → **Se connecter** |
| Consulter son tableau de bord | `GET /api/dashboard` | `Plateforme` / `Utilisateur` | `/` (Vue d'ensemble) |
| Obtenir des recommandations | `GET /api/recommandations` | `Plateforme.recommander()` | `/recommandations` → **Par compétences / Par réputation** |
| Gérer ses compétences | `GET/POST /api/mes-competences` | `Etudiant.ajouter_competence()` | `/competences` → **Ajouter une compétence** |
| Créer / suivre un parcours | `POST /api/parcours` | `Etudiant.creer_parcours()` | `/parcours` → **Nouveau parcours** |
| Ajouter / valider une étape | `POST /api/parcours/<id>/etapes` & `/valider` | `Parcours.ajouter_etape()` / `valider()` | `/parcours` & `/` → **Valider** |
| Demander un mentorat | `POST /api/transmissions` | `Plateforme.creer_transmission()` | `/recommandations` & `/` → **Demander / + Nouvelle demande** |
| Accepter une demande | `POST /api/transmissions/<id>/accepter` | `Mentor.accepter_transmission()` | `/transmissions` & `/` → **Accepter** |
| Planifier une session | `POST /api/transmissions/<id>/sessions` | `Mentor.planifier_session()` | `/transmissions` → **Planifier** |
| Démarrer / terminer une session | `POST /api/sessions/<id>/demarrer` & `/terminer` | `SessionMentorat.demarrer()` / `terminer()` | `/sessions` → **Démarrer / Terminer** |
| Évaluer une session | `POST /api/sessions/<id>/evaluer` | `Etudiant.evaluer()` | `/sessions` → **Évaluer** |
| Valider une compétence (Admin) | `POST /api/admin/competences/<id>/valider` | `Administrateur.valider_competence()` | `/admin/competences` & `/` → **Valider** |
| Modérer un contenu (Admin) | `POST /api/admin/moderer` | `Administrateur.moderer()` | `/admin/moderation` → **Modérer** |

---

## 6. Tests automatisés

```powershell
pytest -q
```

---

## 7. Qui a fait quoi (modèle à compléter — 4 membres)

| Membre | Rôle principal | Modules / Fichiers | Contributions clés |
| :--- | :--- | :--- | :--- |
| **Membre 1** | Modèles & POO | `models/`, `tests/test_models.py` | Hiérarchie de classes, enums, exceptions métier, tests unitaires |
| **Membre 2** | Services & Données | `services/plateforme.py`, `data/donnees_demo.py` | Façade `Plateforme`, moteurs de recommandation, jeu de données démo |
| **Membre 3** | API REST Flask | `app.py`, `api/*.py` | Blueprints `/api`, authentification, gestion des erreurs, service SPA |
| **Membre 4** | Frontend React | `frontend/src/*` | Design system Mentora, tableaux de bord, pages métier, UML & statistiques |
