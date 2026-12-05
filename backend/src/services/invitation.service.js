import { database } from '../config/database.js';
import { listInvitationsForUser } from '../models/invitation.model.js';
import { findRequestForInvitation } from '../models/request.model.js';
import { HttpError } from '../utils/HttpError.js';
import { validateInvitationInput } from '../validations/invitation.validation.js';

export async function createInvitation(clientId, body) {
  const { requestId, workerId } = validateInvitationInput(body);
  const request = await findRequestForInvitation(requestId, clientId, workerId);
  if (!request) {
    throw new HttpError(404, 'REQUEST_OR_WORKER_UNAVAILABLE', 'La demande ou le professionnel n’est plus disponible pour cette invitation.');
  }

  try {
    const result = await database.query(
      `INSERT INTO invitations (request_id, client_id, worker_id)
       VALUES ($1, $2, $3)
       RETURNING id, request_id, client_id, worker_id, status, created_at`,
      [requestId, clientId, workerId],
    );
    return result.rows[0];
  } catch (error) {
    if (error.code === '23505') {
      throw new HttpError(409, 'INVITATION_ALREADY_SENT', 'Ce professionnel a déjà été invité pour cette demande.');
    }
    throw error;
  }
}

export function getInvitationsForUser(user) {
  return listInvitationsForUser(user);
}

export async function respondToInvitation(workerId, invitationId, status) {
  const client = await database.connect();
  try {
    await client.query('BEGIN');
    const invitationResult = await client.query(
      `SELECT i.id, i.request_id, i.client_id, i.status, r.status AS request_status
       FROM invitations i
       JOIN service_requests r ON r.id = i.request_id
       WHERE i.id = $1 AND i.worker_id = $2
       FOR UPDATE OF i, r`,
      [invitationId, workerId],
    );
    const invitation = invitationResult.rows[0];
    if (!invitation) throw new HttpError(404, 'INVITATION_NOT_FOUND', 'Invitation introuvable.');
    if (invitation.status !== 'pending' || invitation.request_status !== 'pending') {
      throw new HttpError(409, 'INVITATION_ALREADY_RESOLVED', 'Cette demande a déjà été traitée.');
    }

    await client.query(
      'UPDATE invitations SET status = $1, updated_at = NOW() WHERE id = $2',
      [status, invitationId],
    );
    if (status === 'accepted') {
      await client.query(
        `UPDATE service_requests
         SET worker_id = $1, status = 'accepted', updated_at = NOW()
         WHERE id = $2`,
        [workerId, invitation.request_id],
      );
      await client.query(
        `INSERT INTO conversations (request_id, client_id, worker_id)
         VALUES ($1, $2, $3)
         ON CONFLICT (request_id) DO NOTHING`,
        [invitation.request_id, invitation.client_id, workerId],
      );
      await client.query(
        `UPDATE invitations SET status = 'declined', updated_at = NOW()
         WHERE request_id = $1 AND id <> $2 AND status = 'pending'`,
        [invitation.request_id, invitationId],
      );
    }
    await client.query('COMMIT');
    return { id: invitationId, status };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
