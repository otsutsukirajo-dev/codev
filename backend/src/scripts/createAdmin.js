import { database } from '../config/database.js';
import { environment } from '../config/environment.js';
import { hashPassword } from '../utils/hashPassword.js';
import { normalizeEmail } from '../validations/auth.validation.js';

async function createAdmin() {
  if (!environment.databaseUrl) throw new Error('DATABASE_URL doit être configuré.');

  const email = normalizeEmail(process.env.ADMIN_EMAIL);
  const password = process.env.ADMIN_PASSWORD;
  const fullName = (process.env.ADMIN_NAME ?? 'Administrateur').trim();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('ADMIN_EMAIL doit contenir une adresse courriel valide.');
  }
  if (typeof password !== 'string' || password.length < 12 || Buffer.byteLength(password) > 72) {
    throw new Error('ADMIN_PASSWORD doit contenir entre 12 et 72 octets.');
  }
  if (fullName.length < 2 || fullName.length > 120) {
    throw new Error('ADMIN_NAME doit contenir entre 2 et 120 caractères.');
  }

  const passwordHash = await hashPassword(password);
  try {
    await database.query(
      `INSERT INTO users (email, password_hash, role, full_name)
       VALUES ($1, $2, 'admin', $3)`,
      [email, passwordHash, fullName],
    );
    console.log(`Administrateur créé : ${email}`);
  } catch (error) {
    if (error.code === '23505') throw new Error('Cette adresse administrateur existe déjà.');
    throw error;
  }
}

try {
  await createAdmin();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await database.end();
}
