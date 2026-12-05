import { HttpError } from '../utils/HttpError.js';

export function errorMiddleware(error, _request, response, _next) {
  if (response.headersSent) return;

  if (error instanceof HttpError) {
    return response.status(error.status).json({
      error: error.code,
      message: error.message,
    });
  }

  console.error(error);
  return response.status(500).json({
    error: 'INTERNAL_SERVER_ERROR',
    message: 'Une erreur inattendue est survenue.',
  });
}
