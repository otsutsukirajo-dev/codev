import { database } from '../config/database.js';
import { HttpError } from '../utils/HttpError.js';
import { verifyToken } from '../utils/generateToken.js';

export async function findAuthenticatedUser(token) {
  if (!token) throw new HttpError(401, 'AUTH_REQUIRED', 'Connectez-vous pour continuer.');

  let payload;
  try {
    payload = await verifyToken(token);
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('JWT_SECRET')) throw error;
    throw new HttpError(401, 'SESSION_INVALID', 'Votre session n’est plus valide.');
  }

  const result = await database.query(
    `SELECT id, email, role, full_name, is_active
     FROM users WHERE id = $1`,
    [payload.sub],
  );
  const user = result.rows[0];
  if (!user || !user.is_active || user.role !== payload.role) {
    throw new HttpError(401, 'SESSION_INVALID', 'Votre session n’est plus valide.');
  }
  if (user.role === 'worker') {
    const workerResult = await database.query('SELECT is_approved FROM workers WHERE user_id = $1', [user.id]);
    if (!workerResult.rows[0]?.is_approved) {
      throw new HttpError(403, 'WORKER_NOT_APPROVED', 'Votre compte attend l’autorisation de l’administration.');
    }
  }

  return {
    id: user.id,
    email: user.email,
    role: user.role,
    fullName: user.full_name,
  };
}
