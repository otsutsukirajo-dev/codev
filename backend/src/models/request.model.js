import { database } from '../config/database.js';

export async function createRequest(clientId, request) {
  const result = await database.query(
    `INSERT INTO service_requests (client_id, category, description, requested_at, location)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, client_id, worker_id, category, description, requested_at, location, status, created_at`,
    [clientId, request.category, request.description, request.requestedAt, request.location],
  );
  return result.rows[0];
}

export async function listRequestsForUser(user) {
  const result = await database.query(
    `SELECT r.id, r.client_id, r.worker_id, r.category, r.description, r.requested_at,
            r.location, r.status, r.created_at, client.full_name AS client_name,
            worker.full_name AS worker_name
     FROM service_requests r
     JOIN users client ON client.id = r.client_id
     LEFT JOIN users worker ON worker.id = r.worker_id
     WHERE ($1 = 'admin')
        OR ($1 = 'client' AND r.client_id = $2)
        OR ($1 = 'worker' AND (
          r.worker_id = $2 OR EXISTS (
            SELECT 1 FROM invitations i
            WHERE i.request_id = r.id AND i.worker_id = $2
          )
        ))
     ORDER BY r.created_at DESC
     LIMIT 100`,
    [user.role, user.id],
  );
  return result.rows;
}

export async function findRequestForInvitation(requestId, clientId, workerId) {
  const result = await database.query(
    `SELECT r.id, r.client_id, r.category, r.status, w.user_id AS worker_id
     FROM service_requests r
     JOIN workers w ON w.user_id = $3
     WHERE r.id = $1
       AND r.client_id = $2
       AND r.status = 'pending'
       AND w.category = r.category
       AND w.is_approved = TRUE
       AND w.is_available = TRUE`,
    [requestId, clientId, workerId],
  );
  return result.rows[0] ?? null;
}
