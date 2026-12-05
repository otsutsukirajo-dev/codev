import { findApprovedWorkers, getWorkerProfile, saveWorkerProfile } from '../services/worker.service.js';
import { sendData } from '../utils/apiResponse.js';

export async function listWorkers(request, response) {
  const workers = await findApprovedWorkers(request.query.category);
  return sendData(response, workers);
}

export async function getMyWorkerProfile(request, response) {
  const profile = await getWorkerProfile(request.user.id);
  return sendData(response, profile);
}

export async function updateMyWorkerProfile(request, response) {
  const profile = await saveWorkerProfile(request.user.id, request.body);
  return sendData(response, profile);
}
