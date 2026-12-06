import { HttpError } from '../utils/HttpError.js';

export function requireValidId(value, label = 'Identifiant') {
  if (typeof value !== 'string' || !/^[1-9]\d{0,18}$/.test(value)) {
    throw new HttpError(400, 'INVALID_ID', `${label} invalide.`);
  }
  return value;
}
