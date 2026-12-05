# Architecture du projet

- `frontend/` contient l’application React/Vite et ses portails `/client`, `/admin` et `/worker`.
- `backend/` contient l’API Express, la configuration PostgreSQL et le point d’entrée serveur.
- `database/` contient le schéma PostgreSQL actuel et accueillera les migrations et données de départ.
- `documentation/` contient les notes d’architecture et les documents techniques.

Les contrôleurs, modèles, routes métier, permissions, Socket.IO et authentification sont des modules prévus, mais pas encore implémentés. Les routes de portail ne sont donc pas protégées.
