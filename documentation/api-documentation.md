# API (état actuel)

## Vérification de disponibilité

- `GET /api/health` — renvoie `{ "status": "ok", "service": "ouvrier-api" }`.

Les autres endpoints métier restent à implémenter. En développement, Vite relaie `/api` vers le backend sur `http://localhost:3000`.
