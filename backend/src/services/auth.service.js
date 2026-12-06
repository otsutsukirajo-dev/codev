import { database } from '../config/database.js';
import { generateToken } from '../utils/generateToken.js';
import { HttpError } from '../utils/HttpError.js';
import { hashPassword, verifyPassword } from '../utils/hashPassword.js';
import { findUserByEmail, toPublicUser } from '../models/user.model.js';

export async function registerClient({ email, password, fullName }) {
  const client = await database.connect();
  try {
    await client.query('BEGIN');
    const userResult = await client.query(
      `INSERT INTO users (email, password_hash, role, full_name)
       VALUES ($1, $2, 'client', $3)
       RETURNING id, email, role, full_name`,
      [email, await hashPassword(password), fullName],
    );
    const user = userResult.rows[0];
    const token = await generateToken(user);
    await client.query('INSERT INTO clients (user_id) VALUES ($1)', [user.id]);
    await client.query('COMMIT');
    return { user: toPublicUser(user), token };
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

export async function login({ email, password }) {
  const user = await findUserByEmail(email);
  if (!user) {
    await hashPassword(password);
    throw new HttpError(401, 'INVALID_CREDENTIALS', 'Adresse courriel ou mot de passe incorrect.');
  }

  if (!(await verifyPassword(password, user.password_hash))) {
    throw new HttpError(401, 'INVALID_CREDENTIALS', 'Adresse courriel ou mot de passe incorrect.');
  }
  if (!user.is_active) {
    throw new HttpError(403, 'ACCOUNT_DISABLED', 'Ce compte est désactivé.');
  }
  if (user.role === 'worker' && !user.is_approved) {
    throw new HttpError(403, 'WORKER_NOT_APPROVED', 'Votre compte attend l’autorisation de l’administration.');
  }

  return { user: toPublicUser(user), token: await generateToken(user) };
}
