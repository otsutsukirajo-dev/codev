# Handicap Assistance — plateforme d’assistance

Base de projet pour une plateforme d’assistance accessible reliant des clients à des professionnels du transport adapté, de l’accompagnement et de l’interprétation.

## Prérequis

- Node.js 20 ou plus récent
- npm 10 ou plus récent
- PostgreSQL pour les prochaines étapes de développement des fonctionnalités métier

## Démarrer en local

```bash
npm install
Copy-Item backend\.env.example backend\.env
npm run dev
```

Le frontend est disponible sur `http://localhost:5173`.

- Espace client : `http://localhost:5173/client`
- Espace administration : `http://localhost:5173/admin`
- Espace ouvrier (première page) : `http://localhost:5173/worker`
- API backend : `http://localhost:3000`
- Vérification de l’API : `http://localhost:3000/api/health`

Le sélecteur en haut de chaque espace permet de passer entre les portails client, administration et ouvrier. En développement, le frontend relaie automatiquement les requêtes `/api` vers le serveur Express. Le statut de l’API est visible dans les portails.

Le schéma PostgreSQL initial se trouve dans `database/schema.sql`. Créez une base `ouvrier`, puis appliquez le schéma avec votre outil PostgreSQL avant d’ajouter les fonctionnalités qui nécessitent les données.

## Structure

- `frontend/src/pages/` — écrans client, administration et ouvrier
- `frontend/src/components/common/` — composants partagés entre les portails
- `frontend/src/routes/` — définition des routes frontend
- `frontend/src/services/` — appels à l’API backend
- `backend/` — backend Node.js/Express et configuration PostgreSQL
- `database/schema.sql` — premières tables PostgreSQL
- `documentation/` — cahier des charges et documentation technique

Les écrans et leurs données sont actuellement une démonstration frontend. Le backend expose uniquement la vérification `/api/health`; les actions d’administration et les formulaires ne sont pas encore reliés à PostgreSQL. L’authentification et les permissions par rôle sont à implémenter avant tout déploiement réel : les routes `/admin`, `/client` et `/worker` ne sont pas encore protégées. Les dossiers de contrôleurs, modèles, routes et migrations sont des emplacements prévus, pas encore des fonctionnalités actives.
