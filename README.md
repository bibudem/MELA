# MELA — Gestion des acquisitions

Application web de gestion des ressources documentaires : monographies, films Kanopy et prêts numériques. Elle permet de consulter, ajouter et modifier des fiches, d'importer des lots depuis des fichiers Excel et de suivre l'historique des importations.

## Structure

```
MELA/
├── src/        Frontend Angular
└── backend/    API REST Express.js
```

## Prérequis

- Node.js 18 ou plus récent
- MySQL

## Installation

```bash
npm install
cd backend
npm install --ignore-scripts
```

Les fichiers de configuration ne sont pas versionnés. Les créer à partir des modèles :

| Modèle | Fichier | Contenu |
|--------|---------|---------|
| `backend/config/config.example.js` | `backend/config/config.js` | Azure AD, secret JWT, proxy |
| `backend/config/config.example.json` | `backend/config/config.json` | Base de données |
| `backend/.env.example` | `backend/.env.local` | Développement local |

## Démarrage

```bash
cd backend
npm start
```

```bash
npm start
```

L'API écoute sur le port 9211 et l'interface sur `http://localhost:4200`.

## Développement local

Lorsque `backend/.env.local` existe, il est chargé automatiquement. Il permet d'utiliser une base locale (`mela-local`, utilisateur `root`) et de remplacer Azure AD par une connexion simulée (`AUTH_MODE=local`) ; `config.js` et `config.json` ne sont alors pas nécessaires.

```bash
cd backend
npm start
```

```bash
npm run start:local
```

Sur `http://localhost:4200`, le bouton **Connexion** propose trois profils :

- **Admin** : accès complet (ajout, modification, importations, journaux, configuration)
- **Lecteur** : consultation seulement
- **Non autorisé** : redirigé vers la page d'accès refusé

## Fonctionnalités

- **Catalogue** : consultation, ajout et modification des monographies, films et prêts ; recherche, filtres, tri et pagination
- **Importation** : mise à jour par lots depuis des fichiers Excel, avec aperçu avant confirmation
- **Processus** : historique et détail de chaque importation
- **Journaux** : erreurs d'importation et d'exécution
- **Configuration** : modes d'achat et fonds documentaires
- **Tableau de bord** : compteurs par type de ressource et date de dernière mise à jour

## Technologies

Angular 15, Angular Material, Bootstrap, Express.js, MySQL, Passport (Azure AD), SheetJS, ngx-translate.

## Auteure

Natalia Jabinschi — développement et responsable du projet, DRIN, Bibliothèques de l'Université de Montréal

## Licence

Distribué sous licence MIT. Voir le fichier [LICENSE](LICENSE).

© [Bibliothèques de l'Université de Montréal](https://github.com/bibudem)
