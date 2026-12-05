import { HttpError } from '../utils/HttpError.js';

export function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

function validateCredentials(email, password) {
  const normalizedEmail = normalizeEmail(email);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new HttpError(400, 'INVALID_EMAIL', 'Saisissez une adresse courriel valide.');
  }
  if (typeof password !== 'string' || password.length < 12 || Buffer.byteLength(password) > 72) {
    throw new HttpError(400, 'INVALID_PASSWORD', 'Le mot de passe doit contenir au moins 12 caractères.');
  }
  return { email: normalizedEmail, password };
}

export function validateRegistration(body = {}) {
  const { email, password } = validateCredentials(body.email, body.password);
  const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
  if (fullName.length < 2 || fullName.length > 120) {
    throw new HttpError(400, 'INVALID_NAME', 'Le nom doit contenir entre 2 et 120 caractères.');
  }
  return { email, password, fullName };
}

export function validateLogin(body = {}) {
  return validateCredentials(body.email, body.password);
}
