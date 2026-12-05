import {
  createConversationMessage,
  getConversationMessages,
  getUserConversations,
} from '../services/messaging.service.js';
import { requireValidId } from '../middlewares/validation.middleware.js';
import { sendData } from '../utils/apiResponse.js';

export async function conversations(request, response) {
  return sendData(response, await getUserConversations(request.user));
}

export async function messages(request, response) {
  const conversationId = requireValidId(request.params.conversationId, 'Conversation');
  return sendData(response, await getConversationMessages(request.user, conversationId));
}

export async function sendMessage(request, response) {
  const conversationId = requireValidId(request.params.conversationId, 'Conversation');
  return sendData(response, await createConversationMessage(request.user, conversationId, request.body), 201);
}
