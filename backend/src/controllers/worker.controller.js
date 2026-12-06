import { findApprovedWorkers } from '../services/worker.service.js';
import { sendData } from '../utils/apiResponse.js';

export async function listWorkers(request, response) {
  const workers = await findApprovedWorkers(request.query.category);
  return sendData(response, workers);
}
