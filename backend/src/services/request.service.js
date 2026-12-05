import { createRequest, listRequestsForUser } from '../models/request.model.js';
import { validateRequestInput } from '../validations/request.validation.js';

export async function createClientRequest(clientId, body) {
  return createRequest(clientId, validateRequestInput(body));
}

export function getRequestsForUser(user) {
  return listRequestsForUser(user);
}
