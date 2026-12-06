# Tohana — plateforme d’assistance

🌐 **Application en ligne :** https://codev-c18.pages.dev/

Base de projet pour une plateforme d’assistance accessible reliant des clients à des professionnels du transport adapté, de l’accompagnement et de l’interprétation.

## Prérequis

- Node.js 20 ou plus récent
- npm 10 ou plus récent
- PostgreSQL 14 ou plus récent

## Démarrer en local

```bash
npm install
Copy-Item backend\.env.example backend\.env
npm run dev
```

Le frontend est disponible sur `http://localhost:5173`.

- Espace client : `http://localhost:5173/client`
- Espace administration : `http://localhost:5173/admin`
- Espace professionnel (première page) : `http://localhost:5173/worker`
- API backend : `http://localhost:3000`
- Vérification de l’API : `http://localhost:3000/api/health`

Le sélecteur en haut de chaque espace permet de passer entre les portails client, administration et professionnel. En développement, le frontend relaie automatiquement les requêtes `/api` vers le serveur Express. Le statut de l’API est visible dans les portails.

Le schéma PostgreSQL initial se trouve dans `database/schema.sql`. Créez une base `ouvrier`, puis appliquez le schéma avec votre outil PostgreSQL avant d’ajouter les fonctionnalités qui nécessitent les données.

Pour activer l’API, renseignez `DATABASE_URL` et `JWT_SECRET` dans `backend/.env`, puis appliquez les migrations et créez le compte administrateur :

```powershell
npm run db:migrate --workspace backend
$env:ADMIN_EMAIL="admin@example.com"
$env:ADMIN_PASSWORD="un-mot-de-passe-de-12-caracteres-minimum"
npm run admin:create --workspace backend
```

Le compte client peut être créé depuis l’écran d’inscription. Les comptes professionnels sont créés par l’administration et doivent être approuvés avant leur première connexion. Lancer les tests backend avec `npm test`.

## Créer l’application Android

L’application Android utilise Capacitor et embarque le build du frontend. Pour que l’authentification et les données fonctionnent, l’API doit être déployée sur une adresse HTTPS accessible depuis le téléphone ou l’émulateur.

1. Renseignez l’URL publique de l’API dans `frontend/.env` :

   ```dotenv
   VITE_API_BASE_URL=https://api.votre-domaine.example
   ```

2. Dans `backend/.env`, autorisez l’origine Capacitor, en conservant aussi l’origine web si nécessaire :

   ```dotenv
   CLIENT_ORIGIN=http://localhost:5173,https://localhost
   ```

   En production, la session utilise un cookie `Secure` avec `SameSite=None` pour fonctionner depuis l’application mobile. Les écritures API sont limitées aux origines configurées.

3. Créez la plateforme Android une seule fois, puis ouvrez-la dans Android Studio :

   ```powershell
   npm install
   npm run android:add
   npm run android:open
   ```

4. Dans Android Studio, utilisez **Build > Build Bundle(s) / APK(s) > Build APK(s)**. L’APK de débogage sera dans `android/app/build/outputs/apk/debug/`.

Après chaque changement du frontend, lancez `npm run android:sync` avant de reconstruire l’APK. `npm run android:apk` construit directement l’APK de débogage depuis PowerShell.

## Structure

- `frontend/src/pages/` — écrans client, administration et professionnel
- `frontend/src/components/common/` — composants partagés entre les portails
- `frontend/src/routes/` — définition des routes frontend
- `frontend/src/services/` — appels à l’API backend
- `backend/` — backend Node.js/Express et configuration PostgreSQL
- `database/schema.sql` — premières tables PostgreSQL
- `documentation/` — cahier des charges et documentation technique

L’authentification et les protections de rôle, les demandes, les invitations, les conversations privées et l’approbation des comptes professionnels utilisent l’API et PostgreSQL. L’espace d’administration propose aussi la création de comptes professionnels. Certaines pages et fonctionnalités restent à développer (notamment disponibilités, contrats, interventions, réclamations, réinitialisation de mot de passe et notifications temps réel) ; elles ne sont pas encore disponibles pour un déploiement de production.
