# MELA — Gestion des acquisitions

Application web de gestion des ressources documentaires : monographies, films Kanopy et prêts numériques. Elle permet de consulter, ajouter et modifier des fiches, d'importer des lots depuis des fichiers Excel et de suivre l'historique des processus d'importation.

## Structure du projet

```
projet-mela/
├── src/          Interface Angular (frontend)
└── backend/      API REST Express.js (backend)
```

## Prérequis

- Node.js 18 ou plus récent
- Angular CLI 15
- MySQL — base de données `mela`

## Installation

**Frontend**

```bash
npm install
```

**Backend**

```bash
cd backend
npm install
```

Les fichiers de configuration contenant des secrets ne sont pas versionnés (voir `.gitignore`). Les créer à partir des modèles :

- `backend/config/config.example.js` → `backend/config/config.js` (identifiants Azure AD, secret JWT, proxy) ;
- `backend/config/config.example.json` → `backend/config/config.json` (base de données) ;
- `backend/.env.example` → `backend/.env.local` (développement local uniquement).

Renseigner `backend/config/config.json` avec les informations de connexion à la base de données :

```json
{
  "host": "localhost",
  "user": "nom_utilisateur",
  "database": "mela",
  "password": "mot_de_passe"
}
```

## Démarrage

Lancer les deux serveurs dans des terminaux séparés.

**Backend** (port 3000 par défaut)

```bash
cd backend
npm start
```

**Frontend** (port 4200)

```bash
ng serve
```

L'application est ensuite accessible à `http://localhost:4200`.

## Développement local (base `mela-local`, authentification simulée)

Ce mode n'utilise ni Azure AD ni le proxy UdeM. La configuration est dans `backend/.env.local` :
base `mela-local` sur `localhost:3306`, utilisateur `root` sans mot de passe, `AUTH_MODE=local`.

1. Copier `backend/.env.example` en `backend/.env.local` (à ajuster au besoin).
   Créer la table des prêts si elle manque : exécuter `backend/sql/local-tbl_prets.sql` dans `mela-local`.
2. Installer les dépendances :
   ```bash
   npm install
   cd backend && npm install --ignore-scripts
   ```
   `--ignore-scripts` évite la compilation de `sqlite3` (tiré par `node-browser-history`, inutilisé), qui échoue avec Node 24.
3. Lancer les deux serveurs dans des terminaux séparés :
   ```bash
   cd backend && npm start             # API sur le port 9211 (charge .env.local automatiquement)
   npm run start:local                 # Angular sur http://localhost:4200, /api redirigé vers le port 9211
   ```
4. Ouvrir http://localhost:4200, cliquer sur **Connexion**, puis choisir un profil :
   - **Admin** (groupe `bib-aut-mela-gestionnaires`) : accès complet (ajout, modification, importations, journaux, outils) ;
   - **Lecteur** (groupe `bib-aut-mela-lecteurs`) : consultation seulement ;
   - **Non autorisé** (aucun groupe MELA) : redirigé vers la page `/not-user`.

   Accès direct : http://localhost:4200/api/auth/login?role=admin, `?role=lecteur` ou `?role=notuser`.
   Pour changer de profil, se déconnecter depuis le menu utilisateur.

## Fonctionnalités principales

**Catalogue**
- Consultation, ajout et modification de monographies, films Kanopy et prêts numériques
- Recherche par mot-clé avec pagination côté serveur
- Filtrage par type de ressource et tri sur toutes les colonnes

**Importation en masse**
- Chargement de fichiers Excel pour mettre à jour des lots de monographies, films ou prêts
- Aperçu des données avant confirmation
- Enregistrement des erreurs ligne par ligne dans les logs

**Processus**
- Historique de chaque importation : date, responsable, statut, fichier source
- Détail des enregistrements traités par processus

**Configuration**
- Gestion des modes d'achat et des fonds documentaires

**Tableau de bord**
- Compteurs globaux par type de ressource
- Date de la dernière mise à jour du catalogue

## Technologies

| Couche | Technologie |
|--------|-------------|
| Frontend | Angular 15, Angular Material, Bootstrap |
| Backend | Express.js, Node.js |
| Base de données | MySQL |
| Authentification | Passport (SAML / OAuth2) |
| Traitement Excel | SheetJS (xlsx) |
| Internationalisation | ngx-translate |

## Commandes Angular utiles

```bash
ng serve                  # Serveur de développement
ng build                  # Compilation de production (dist/)
ng generate component X   # Générer un nouveau composant
ng test                   # Tests unitaires (Karma)
```

---

Conçu et développé par **Natalia Jabinschi**  
Direction des bibliothèques — Université de Montréal
