import { database } from '../config/database.js';

export async function listConversationsForUser(user) {
  const participantColumn = user.role === 'client' ? 'client_id' : 'worker_id';
  const otherParticipantColumn = user.role === 'client' ? 'worker_id' : 'client_id';
  const result = await database.query(
    `SELECT c.id, c.request_id, c.created_at, r.category, r.requested_at,
            other.full_name AS participant_name,
            latest.body AS latest_message, latest.created_at AS latest_message_at
     FROM conversations c
     JOIN users other ON other.id = c.${otherParticipantColumn}
     JOIN service_requests r ON r.id = c.request_id
     LEFT JOIN LATERAL (
       SELECT m.body, m.created_at
       FROM messages m
       WHERE m.conversation_id = c.id
       ORDER BY m.id DESC
       LIMIT 1
     ) latest ON TRUE
     WHERE c.${participantColumn} = $1
     ORDER BY COALESCE(latest.created_at, c.created_at) DESC
     LIMIT 100`,
    [user.id],
  );
  return result.rows;
}

export async function findConversationForUser(conversationId, user) {
  const participantColumn = user.role === 'client' ? 'client_id' : 'worker_id';
  const otherParticipantColumn = user.role === 'client' ? 'worker_id' : 'client_id';
  const result = await database.query(
    `SELECT c.id, c.request_id, c.${otherParticipantColumn} AS participant_id,
            other.full_name AS participant_name
     FROM conversations c
     JOIN users other ON other.id = c.${otherParticipantColumn}
     WHERE c.id = $1 AND c.${participantColumn} = $2`,
    [conversationId, user.id],
  );
  return result.rows[0] ?? null;
}

export async function listMessagesForConversation(conversationId) {
  const result = await database.query(
    `SELECT id, conversation_id, sender_id, body, created_at
     FROM (
       SELECT id, conversation_id, sender_id, body, created_at
       FROM messages
       WHERE conversation_id = $1
       ORDER BY id DESC
       LIMIT 100
     ) recent
     ORDER BY id ASC`,
    [conversationId],
  );
  return result.rows;
}

export async function insertConversationMessage(conversationId, senderId, body) {
  const result = await database.query(
    `INSERT INTO messages (conversation_id, sender_id, body)
     VALUES ($1, $2, $3)
     RETURNING id, conversation_id, sender_id, body, created_at`,
    [conversationId, senderId, body],
  );
  return result.rows[0];
}

export async function getConversationSummary() {
  const result = await database.query(
    `SELECT
       (SELECT COUNT(*) FROM conversations) AS conversations,
       (SELECT COUNT(*) FROM messages) AS messages,
       (SELECT COUNT(*) FROM messages WHERE created_at >= NOW() - INTERVAL '24 hours') AS messages_last_24_hours`,
  );
  return Object.fromEntries(
    Object.entries(result.rows[0]).map(([key, value]) => [key, Number(value)]),
  );
}
