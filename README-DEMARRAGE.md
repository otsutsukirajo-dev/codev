# Handicap Assistance — démarrage

## Démarrage avec Docker (recommandé)

Prérequis : Docker Desktop ou Docker Engine + Docker Compose.

1. À la racine du projet, créez un fichier `.env` contenant :

```env
POSTGRES_PASSWORD=changez-ce-mot-de-passe
JWT_SECRET=une-cle-aleatoire-d-au-moins-32-caracteres
```

2. Lancez l'application :

```bash
docker compose up --build
```

3. Ouvrez http://localhost:8080

L'API est disponible derrière le proxy `/api`. PostgreSQL conserve ses données dans le volume `postgres_data`. Les migrations non vides sont appliquées au démarrage du backend.

## Démarrage manuel

Prérequis : Node.js 22+, npm et PostgreSQL.

1. À la racine du projet (le dossier qui contient le `package.json` principal), installez toutes les dépendances : `npm install`. Cette étape est obligatoire après extraction de l’archive ; elle installe notamment `dotenv`, déjà déclaré dans `backend/package.json`.
2. Copiez `backend/.env.example` vers `backend/.env`, puis configurez `DATABASE_URL`, `JWT_SECRET` (32 caractères minimum) et `CLIENT_ORIGIN=http://localhost:5173`.
3. Créez la base PostgreSQL indiquée dans `DATABASE_URL`.
4. `npm run db:migrate`
5. Dans un terminal : `npm run dev:backend`
6. Dans un autre terminal : `npm run dev:frontend`
7. Ouvrez http://localhost:5173

Pour créer le premier administrateur, renseignez `ADMIN_EMAIL`, `ADMIN_PASSWORD` (12 caractères minimum) et `ADMIN_NAME` dans `backend/.env`, puis lancez `npm run admin:create`.

## État fonctionnel connu — à lire

Les trois archives fournies ont été réunies dans une structure monorepo et les scripts de démarrage ont été ajoutés. Les fichiers JavaScript du backend passent la vérification syntaxique et les 4 tests présents passent.

**Ce projet n'est toutefois pas encore une version complète prête pour la production.** Le code source contient des modules explicitement laissés en TODO : contrats, missions/interventions, notifications, avis, réclamations, disponibilités, pièces jointes et plusieurs services/pages du frontend. Les migrations SQL 011 à 020 sont des placeholders. Ces fonctions ne peuvent donc pas être considérées comme opérationnelles.

Le build frontend n'a pas pu être validé dans l'environnement de préparation : l'archive inclut un dossier `node_modules` incomplet (binaire Vite absent). Le dossier a été retiré du paquet ; `npm install` ou le build Docker réinstalle les dépendances. La compilation doit être confirmée sur une machine avec accès au registre npm.

Le mode clair/sombre et le sélecteur multilingue sont intégrés. La traduction malagasy est appliquée aux libellés présents dans le dictionnaire central ; certains contenus spécifiques aux pages restent en français ou doivent être complétés au fil des écrans.


## Comptes de démonstration (tests locaux uniquement)

Après avoir démarré PostgreSQL et appliqué les migrations, vérifiez que les dépendances sont installées depuis la racine du projet (`npm install`), puis exécutez :

```bash
npm run db:seed:test
```

Cette commande crée ou réinitialise trois comptes de test dans la base configurée :

| Rôle | Adresse | Mot de passe local de démonstration |
|---|---|---|
| Administrateur | `admin.demo@tohana.local` | `AdminDemo!2026` |
| Client | `client.demo@tohana.local` | `ClientDemo!2026` |
| Professionnel | `worker.demo@tohana.local` | `WorkerDemo!2026` |

Ces identifiants sont réservés à un environnement local de test. Le script refuse de s'exécuter lorsque `NODE_ENV=production`. Vous pouvez personnaliser les identifiants avec `TEST_ADMIN_EMAIL`, `TEST_ADMIN_PASSWORD`, `TEST_CLIENT_EMAIL`, `TEST_CLIENT_PASSWORD`, `TEST_WORKER_EMAIL` et `TEST_WORKER_PASSWORD`.

Le rôle administrateur n'est pas accessible via l'inscription publique. Les comptes professionnels restent créés par l'administration.

## Langue et apparence

Le sélecteur en bas à droite permet de choisir Français, Malagasy ou English. Le choix est conservé dans le navigateur. Le bouton avec la lune / le soleil bascule entre les thèmes clair et sombre ; le choix est également conservé. Le thème sombre s'appuie sur les variables de couleurs globales du projet.

La traduction malagasy couvre les libellés communs et les principaux écrans de connexion, de navigation et de gestion. Les textes métier ajoutés ultérieurement doivent être ajoutés au dictionnaire `translations` dans `frontend/src/contexts/SettingsContext.jsx`.


## Dépannage — erreur `ERR_MODULE_NOT_FOUND: dotenv`

Si Node affiche `Cannot find package 'dotenv'`, cela signifie que les dépendances npm ne sont pas installées dans ce dossier (ou que l’installation a échoué). Depuis la racine du projet, lancez :

```bash
npm install
npm ls dotenv --workspace backend
npm run db:seed:test
```

Ne lancez pas `npm run db:seed:test` avant `npm install`. Si `npm install` échoue, corrigez d’abord l’erreur réseau/registre npm affichée par cette commande.
