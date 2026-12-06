import 'dotenv/config';

const port = Number(process.env.PORT ?? 3000);
const configuredClientOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
const clientOrigins = [...new Set([
  ...configuredClientOrigins,
  'https://localhost',
  'https://tohana.vercel.app',
])];

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT doit être un numéro de port valide.');
}

export const environment = Object.freeze({
  port,
  clientOrigins,
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  authCookieName: 'ha_session',
});
