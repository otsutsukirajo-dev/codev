import {
  assertConversationAccess,
  createConversationMessage,
} from '../services/messaging.service.js';
import { requireValidId } from '../middlewares/validation.middleware.js';
import { HttpError } from '../utils/HttpError.js';

function roomName(conversationId) {
  return `conversation:${conversationId}`;
}

function acknowledge(callback, payload) {
  if (typeof callback === 'function') {
    callback(payload);
  }
}

function handleError(error, callback) {
  if (!(error instanceof HttpError)) {
    console.error('Erreur Socket.IO:', error);
  }

  acknowledge(callback, {
    ok: false,
    error: {
      code: error instanceof HttpError
        ? error.code
        : 'INTERNAL_ERROR',
      message: error instanceof HttpError
        ? error.message
        : 'Une erreur est survenue.',
    },
  });
}

export function registerMessageSocket(io, socket) {

  // Rejoindre une conversation après vérification des droits.
  socket.on('conversation:join', async (payload, callback) => {
    try {
      const conversationId = requireValidId(
        payload?.conversationId,
        'Conversation',
      );

      await assertConversationAccess(
        socket.data.user,
        conversationId,
      );

      await socket.join(roomName(conversationId));

      acknowledge(callback, {
        ok: true,
        conversationId,
      });
    } catch (error) {
      handleError(error, callback);
    }
  });

  // Quitter une conversation.
  socket.on('conversation:leave', async (payload, callback) => {
    try {
      const conversationId = requireValidId(
        payload?.conversationId,
        'Conversation',
      );

      await socket.leave(roomName(conversationId));

      acknowledge(callback, {
        ok: true,
        conversationId,
      });
    } catch (error) {
      handleError(error, callback);
    }
  });

  // Envoyer un message.
  socket.on('message:send', async (payload, callback) => {
    try {
      const conversationId = requireValidId(
        payload?.conversationId,
        'Conversation',
      );

      const room = roomName(conversationId);

      if (!socket.rooms.has(room)) {
        throw new HttpError(
          403,
          'CONVERSATION_NOT_JOINED',
          'Rejoignez la conversation avant d’envoyer un message.',
        );
      }

      const message = await createConversationMessage(
        socket.data.user,
        conversationId,
        { body: payload?.body },
      );

      // Diffusion aux participants connectés.
      io.to(room).emit('message:new', message);

      acknowledge(callback, {
        ok: true,
        message,
      });
    } catch (error) {
      handleError(error, callback);
    }
  });
}
