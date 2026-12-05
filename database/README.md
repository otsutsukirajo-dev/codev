# Base de données

`schema.sql` est le schéma initial complet. Les migrations versionnées et leur exécuteur sont dans `migrations/` et `backend/src/scripts/migrate.js`. Appliquez-les avec `npm run db:migrate --workspace backend` après avoir configuré `DATABASE_URL`.

La création du premier administrateur se fait explicitement avec `ADMIN_EMAIL`, `ADMIN_PASSWORD` et `ADMIN_NAME` définis dans `backend/.env`, puis `npm run admin:create --workspace backend`. Aucun compte administrateur public n’est autorisé.

Les conversations privées sont créées lorsqu’une invitation est acceptée. Les routes de messagerie ne sont accessibles qu’au client et au professionnel participants ; l’API admin ne renvoie que des statistiques agrégées. Appliquez les migrations `009_conversations.sql` et `010_messages.sql` avant de démarrer la messagerie.
