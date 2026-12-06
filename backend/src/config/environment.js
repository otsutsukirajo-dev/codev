import 'dotenv/config';

const port = Number(process.env.PORT ?? 3000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT doit être un numéro de port valide.');
}

export const environment = Object.freeze({
  port,
  clientOrigins: [...new Set([
    ...(process.env.CLIENT_ORIGIN ?? 'http://localhost:5173').split(','),
    ...(process.env.NATIVE_CLIENT_ORIGIN ?? 'http://localhost').split(','),
  ].map((origin) => origin.trim()).filter(Boolean))],
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  authCookieName: 'ha_session',
});
