import { findWorkerProfile, listApprovedWorkers, updateWorkerProfile } from '../models/worker.model.js';
import { database } from '../config/database.js';
import { HttpError } from '../utils/HttpError.js';
import { validateWorkerProfileInput } from '../validations/worker.validation.js';

const categories = new Set(['transport', 'security', 'interpretation']);

export async function findApprovedWorkers(category) {
  if (category && !categories.has(category)) {
    throw new HttpError(400, 'INVALID_CATEGORY', 'Choisissez une spécialité valide.');
  }
  return listApprovedWorkers(category);
}

export async function getWorkerProfile(userId) {
  const profile = await findWorkerProfile(userId);
  if (!profile) throw new HttpError(404, 'WORKER_NOT_FOUND', 'Profil professionnel introuvable.');
  return profile;
}

export async function saveWorkerProfile(userId, body) {
  const profile = await findWorkerProfile(userId);
  if (!profile) throw new HttpError(404, 'WORKER_NOT_FOUND', 'Profil professionnel introuvable.');
  const input = validateWorkerProfileInput(body);
  await updateWorkerProfile(userId, input);
  return findWorkerProfile(userId);
}

export async function listAdminWorkers() {
  const result = await database.query(
    `SELECT u.id, u.full_name, u.email, u.phone, u.is_active, u.created_at,
            w.category, w.biography, w.service_area, w.is_approved, w.is_available,
            w.is_demo
     FROM workers w
     JOIN users u ON u.id = w.user_id
     ORDER BY w.is_approved ASC, u.created_at DESC
     LIMIT 200`,
  );
  return result.rows;
}

export async function createWorkerAccount(input) {
  const client = await database.connect();
  try {
    await client.query('BEGIN');
    const userResult = await client.query(
      `INSERT INTO users (email, password_hash, role, full_name)
       VALUES ($1, $2, 'worker', $3)
       RETURNING id, email, role, full_name`,
      [input.email, input.passwordHash, input.fullName],
    );
    const user = userResult.rows[0];
    await client.query(
      'INSERT INTO workers (user_id, category) VALUES ($1, $2)',
      [user.id, input.category],
    );
    await client.query('COMMIT');
    return {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      category: input.category,
      is_approved: false,
      is_available: true,
      is_demo: false,
    };
  } catch (error) {
    await client.query('ROLLBACK');
    if (error.code === '23505') {
      throw new HttpError(409, 'EMAIL_ALREADY_REGISTERED', 'Cette adresse courriel est déjà utilisée.');
    }
    throw error;
  } finally {
    client.release();
  }
}

export async function setWorkerApproval(workerId, approved) {
  const result = await database.query(
    `UPDATE workers
     SET is_approved = $1
     WHERE user_id = $2
     RETURNING user_id, is_approved`,
    [approved, workerId],
  );
  if (!result.rows[0]) throw new HttpError(404, 'WORKER_NOT_FOUND', 'Ouvrier introuvable.');
  return result.rows[0];
}
