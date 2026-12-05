import {
  createInvitation,
  getInvitationsForUser,
  respondToInvitation,
} from '../services/invitation.service.js';
import { requireValidId } from '../middlewares/validation.middleware.js';
import { sendData } from '../utils/apiResponse.js';
import { validateInvitationResponse } from '../validations/invitation.validation.js';

export async function sendInvitation(request, response) {
  const invitation = await createInvitation(request.user.id, request.body);
  return sendData(response, invitation, 201);
}

export async function listInvitations(request, response) {
  const invitations = await getInvitationsForUser(request.user);
  return sendData(response, invitations);
}

export async function respond(request, response) {
  const invitationId = requireValidId(request.params.invitationId, 'Invitation');
  const status = validateInvitationResponse(request.body);
  const result = await respondToInvitation(request.user.id, invitationId, status);
  return sendData(response, result);
}
