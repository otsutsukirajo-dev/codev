# Tohana — plateforme d’assistance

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

La racine du site présente une page d’accueil publique. Les écrans de connexion et d’inscription ne sont pas proposés ; les portails client, administration et ouvrier restent protégés par authentification. Le sélecteur en haut de chaque espace permet de passer entre les portails. En développement, le frontend relaie automatiquement les requêtes `/api` vers le serveur Express. Le statut de l’API est visible dans les portails.

Le schéma PostgreSQL initial se trouve dans `database/schema.sql`. Créez une base `ouvrier`, puis appliquez le schéma avec votre outil PostgreSQL avant d’ajouter les fonctionnalités qui nécessitent les données.

## Application Android

L'application Capacitor embarque le frontend React/Sass dans une WebView. Configurez `frontend/.env.mobile` avec l'URL HTTPS du backend accessible au téléphone, puis exécutez `npm run android:setup` une première fois et `npm run android:apk`. Le site et l'APK appellent ce même backend, qui utilise une seule base via `DATABASE_URL`. Le fichier se trouve dans `mobile/android/app/build/outputs/apk/debug/app-debug.apk`. Les détails sont dans [mobile/README.md](./mobile/README.md).

## Structure

- `frontend/src/pages/` — écrans client, administration et ouvrier
- `frontend/src/components/common/` — composants partagés entre les portails
- `frontend/src/routes/` — définition des routes frontend
- `frontend/src/services/` — appels à l’API backend
- `backend/` — backend Node.js/Express et configuration PostgreSQL
- `database/schema.sql` — premières tables PostgreSQL
- `documentation/` — cahier des charges et documentation technique

Le backend Express expose l’authentification, les profils professionnels, les demandes, les invitations et les conversations, avec les données stockées dans PostgreSQL via `DATABASE_URL`. Au démarrage de production (`npm start`), les migrations en attente sont appliquées avant le lancement de l’API. Configurez notamment `JWT_SECRET`, `CLIENT_ORIGIN` et `DATABASE_URL`. Les routes API protégées vérifient la session et le rôle ; les protections des pages frontend complètent cette vérification sans la remplacer. Certaines pages et actions restent des démonstrations ou des espaces en cours de développement.

En production, le frontend utilise `https://tohana.onrender.com` comme URL d’API par défaut. Si le backend est déployé ailleurs, définissez `VITE_API_BASE_URL` dans l’environnement de build du frontend avec l’origine du backend (sans suffixe `/api`). Vérifiez que cette URL répond à `/api/health`.
