import { database } from '../config/database.js';
import { listClients } from '../models/client.model.js';
import { listAdminInvitations } from '../models/invitation.model.js';
import { getRequestsForUser } from './request.service.js';
import { createWorkerAccount, setWorkerApproval } from './worker.service.js';
import { hashPassword } from '../utils/hashPassword.js';
import { validateApprovalInput, validateWorkerInput } from '../validations/worker.validation.js';
import { getConversationSummary } from '../models/conversation.model.js';

export async function getDashboardStats() {
  const result = await database.query(
    `SELECT
       (SELECT COUNT(*) FROM workers w JOIN users u ON u.id = w.user_id WHERE w.is_approved AND u.is_active) AS approved_workers,
       (SELECT COUNT(*) FROM workers w JOIN users u ON u.id = w.user_id WHERE NOT w.is_approved AND u.is_active) AS pending_workers,
       (SELECT COUNT(*) FROM users WHERE role = 'client' AND is_active) AS clients,
       (SELECT COUNT(*) FROM service_requests) AS total_requests,
       (SELECT COUNT(*) FROM invitations WHERE status = 'pending') AS pending_invitations,
       (SELECT COUNT(*) FROM service_requests WHERE status IN ('pending', 'accepted')) AS active_requests`,
  );
  return Object.fromEntries(
    Object.entries(result.rows[0]).map(([key, value]) => [key, Number(value)]),
  );
}

export function getAdminClients() {
  return listClients();
}

export function getAdminRequests(user) {
  return getRequestsForUser({ ...user, role: 'admin' });
}

export function getAdminInvitations() {
  return listAdminInvitations();
}

export function getAdminMessageSummary() {
  return getConversationSummary();
}

export async function addWorker(body) {
  const input = validateWorkerInput(body);
  return createWorkerAccount({
    ...input,
    passwordHash: await hashPassword(input.password),
  });
}

export async function updateWorkerApproval(workerId, body) {
  const approved = validateApprovalInput(body);
  return setWorkerApproval(workerId, approved);
}
