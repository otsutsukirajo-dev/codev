import { requireValidId } from '../middlewares/validation.middleware.js';
import { HttpError } from '../utils/HttpError.js';

export function validateInvitationInput(body = {}) {
  const requestId = requireValidId(String(body.requestId ?? ''), 'Demande');
  const workerId = requireValidId(String(body.workerId ?? ''), 'Ouvrier');
  return { requestId, workerId };
}

export function validateInvitationResponse(body = {}) {
  if (!['accepted', 'declined'].includes(body.status)) {
    throw new HttpError(400, 'INVALID_INVITATION_STATUS', 'La réponse doit être acceptée ou refusée.');
  }
  return body.status;
}
