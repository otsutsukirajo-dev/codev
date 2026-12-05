import {
  addWorker,
  getAdminClients,
  getAdminInvitations,
  getAdminMessageSummary,
  getAdminRequests,
  getDashboardStats,
  updateWorkerApproval,
} from '../services/admin.service.js';
import { listAdminWorkers } from '../services/worker.service.js';
import { requireValidId } from '../middlewares/validation.middleware.js';
import { sendData } from '../utils/apiResponse.js';

export async function dashboard(_request, response) {
  return sendData(response, await getDashboardStats());
}

export async function workers(_request, response) {
  return sendData(response, await listAdminWorkers());
}

export async function createWorker(request, response) {
  return sendData(response, await addWorker(request.body), 201);
}

export async function approveWorker(request, response) {
  const workerId = requireValidId(request.params.workerId, 'Ouvrier');
  return sendData(response, await updateWorkerApproval(workerId, request.body));
}

export async function clients(_request, response) {
  return sendData(response, await getAdminClients());
}

export async function requests(request, response) {
  return sendData(response, await getAdminRequests(request.user));
}

export async function invitations(_request, response) {
  return sendData(response, await getAdminInvitations());
}

export async function messagesSummary(_request, response) {
  return sendData(response, await getAdminMessageSummary());
}
