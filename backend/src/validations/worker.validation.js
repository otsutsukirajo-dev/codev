import { HttpError } from '../utils/HttpError.js';
import { normalizeEmail } from './auth.validation.js';

const categories = new Set(['transport', 'security', 'interpretation']);

export function validateWorkerInput(body = {}) {
  const email = normalizeEmail(body.email);
  const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
  const category = body.category;
  const password = body.password;

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new HttpError(400, 'INVALID_EMAIL', 'Saisissez une adresse courriel valide.');
  }
  if (fullName.length < 2 || fullName.length > 120) {
    throw new HttpError(400, 'INVALID_NAME', 'Le nom doit contenir entre 2 et 120 caractères.');
  }
  if (!categories.has(category)) {
    throw new HttpError(400, 'INVALID_CATEGORY', 'Choisissez une spécialité valide.');
  }
  if (typeof password !== 'string' || password.length < 12 || Buffer.byteLength(password) > 72) {
    throw new HttpError(400, 'INVALID_PASSWORD', 'Le mot de passe temporaire doit contenir au moins 12 caractères.');
  }
  return { email, fullName, category, password };
}

export function validateApprovalInput(body = {}) {
  if (typeof body.approved !== 'boolean') {
    throw new HttpError(400, 'INVALID_APPROVAL', 'Le statut d’autorisation doit être booléen.');
  }
  return body.approved;
}
