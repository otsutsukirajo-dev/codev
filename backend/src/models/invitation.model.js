import { database } from '../config/database.js';

export async function listAdminInvitations() {
  const result = await database.query(
    `SELECT i.id, i.request_id, i.client_id, i.worker_id, i.status, i.created_at,
            r.category, r.status AS request_status, r.requested_at,
            client.full_name AS client_name, worker.full_name AS worker_name
     FROM invitations i
     JOIN service_requests r ON r.id = i.request_id
     JOIN users client ON client.id = i.client_id
     JOIN users worker ON worker.id = i.worker_id
     ORDER BY i.created_at DESC
     LIMIT 100`,
  );
  return result.rows;
}

export async function listInvitationsForUser(user) {
  const participantColumn = user.role === 'worker' ? 'i.worker_id' : 'i.client_id';
  const result = await database.query(
    `SELECT i.id, i.request_id, i.client_id, i.worker_id, i.status, i.created_at,
            r.category, r.description, r.requested_at, r.location,
            client.full_name AS client_name, worker.full_name AS worker_name
     FROM invitations i
     JOIN service_requests r ON r.id = i.request_id
     JOIN users client ON client.id = i.client_id
     JOIN users worker ON worker.id = i.worker_id
     WHERE ${participantColumn} = $1
     ORDER BY i.created_at DESC
     LIMIT 100`,
    [user.id],
  );
  return result.rows;
}
