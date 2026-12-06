import { createClientRequest, getRequestsForUser } from '../services/request.service.js';
import { sendData } from '../utils/apiResponse.js';

export async function createRequest(request, response) {
  const serviceRequest = await createClientRequest(request.user.id, request.body);
  return sendData(response, serviceRequest, 201);
}

export async function listRequests(request, response) {
  const requests = await getRequestsForUser(request.user);
  return sendData(response, requests);
}
