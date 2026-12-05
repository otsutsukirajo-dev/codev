import { HttpError } from '../utils/HttpError.js';

const categories = new Set(['transport', 'security', 'interpretation']);

export function validateRequestInput(body = {}) {
  const category = body.category;
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const location = typeof body.location === 'string' ? body.location.trim() : '';
  const requestedAt = new Date(body.requestedAt);

  if (!categories.has(category)) {
    throw new HttpError(400, 'INVALID_CATEGORY', 'Choisissez un service valide.');
  }
  if (description.length < 5 || description.length > 2000) {
    throw new HttpError(400, 'INVALID_DESCRIPTION', 'La description doit contenir entre 5 et 2 000 caractères.');
  }
  if (Number.isNaN(requestedAt.getTime()) || requestedAt <= new Date()) {
    throw new HttpError(400, 'INVALID_DATE', 'Choisissez une date future valide.');
  }
  if (location.length > 300) {
    throw new HttpError(400, 'INVALID_LOCATION', 'Le lieu ne peut pas dépasser 300 caractères.');
  }
  return { category, description, location: location || null, requestedAt };
}
