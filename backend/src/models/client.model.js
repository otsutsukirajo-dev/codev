import { database } from '../config/database.js';

export async function listClients() {
  const result = await database.query(
    `SELECT u.id, u.full_name, u.email, u.phone, u.created_at
     FROM users u
     WHERE u.role = 'client'
     ORDER BY u.created_at DESC
     LIMIT 100`,
  );
  return result.rows;
}
