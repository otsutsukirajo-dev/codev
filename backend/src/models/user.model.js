import { database } from '../config/database.js';

export async function findUserByEmail(email) {
  const result = await database.query(
    `SELECT u.*, w.is_approved
     FROM users u
     LEFT JOIN workers w ON w.user_id = u.id
     WHERE u.email = $1`,
    [email],
  );
  return result.rows[0] ?? null;
}

export function toPublicUser(user) {
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    fullName: user.full_name,
  };
}
