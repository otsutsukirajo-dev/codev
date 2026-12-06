import { HttpError } from '../utils/HttpError.js';

export function validateMessageInput(body = {}) {
  if (typeof body.body !== 'string') {
    throw new HttpError(400, 'INVALID_MESSAGE', 'Le message doit être du texte.');
  }

  const message = body.body.trim();
  if (!message || message.length > 4000) {
    throw new HttpError(400, 'INVALID_MESSAGE', 'Le message doit contenir entre 1 et 4 000 caractères.');
  }

  return message;
}
