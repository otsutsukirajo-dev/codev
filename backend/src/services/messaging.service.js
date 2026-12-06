import {
  findConversationForUser,
  insertConversationMessage,
  listConversationsForUser,
  listMessagesForConversation,
} from '../models/conversation.model.js';
import { HttpError } from '../utils/HttpError.js';
import { validateMessageInput } from '../validations/message.validation.js';

function assertParticipantRole(user) {
  if (!['client', 'worker'].includes(user.role)) {
    throw new HttpError(
      403,
      'FORBIDDEN',
      'Seuls les participants peuvent accéder aux conversations.',
    );
  }
}

export async function assertConversationAccess(user, conversationId) {
  assertParticipantRole(user);

  const conversation = await findConversationForUser(conversationId, user);

  if (!conversation) {
    throw new HttpError(
      404,
      'CONVERSATION_NOT_FOUND',
      'Conversation introuvable.',
    );
  }

  return conversation;
}

export async function getUserConversations(user) {
  assertParticipantRole(user);
  return listConversationsForUser(user);
}

export async function getConversationMessages(user, conversationId) {
  await assertConversationAccess(user, conversationId);
  return listMessagesForConversation(conversationId);
}

export async function createConversationMessage(user, conversationId, body) {
  assertParticipantRole(user);

  const messageBody = validateMessageInput(body);

  await assertConversationAccess(user, conversationId);

  return insertConversationMessage(
    conversationId,
    user.id,
    messageBody,
  );
}
