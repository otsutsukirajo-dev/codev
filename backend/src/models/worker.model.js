import { database } from '../config/database.js';

export async function listApprovedWorkers(category) {
  const result = await database.query(
    `SELECT u.id, u.full_name, w.category, w.biography, w.service_area, w.languages
     FROM workers w
     JOIN users u ON u.id = w.user_id
     WHERE w.is_approved = TRUE
       AND w.is_available = TRUE
       AND u.is_active = TRUE
       AND ($1::worker_category IS NULL OR w.category = $1)
     ORDER BY u.full_name`,
    [category ?? null],
  );
  return result.rows;
}
