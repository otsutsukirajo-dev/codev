import 'dotenv/config';
import { database } from '../config/database.js';
import { hashPassword } from '../utils/hashPassword.js';

if (process.env.NODE_ENV === 'production') {
  throw new Error('Les comptes de démonstration sont interdits en production.');
}

const demoUsers = [
  {
    email: process.env.TEST_ADMIN_EMAIL || 'admin.demo@tohana.local',
    password: process.env.TEST_ADMIN_PASSWORD || 'AdminDemo!2026',
    name: 'Administrateur de démonstration',
    role: 'admin',
  },
  {
    email: process.env.TEST_CLIENT_EMAIL || 'client.demo@tohana.local',
    password: process.env.TEST_CLIENT_PASSWORD || 'ClientDemo!2026',
    name: 'Client de démonstration',
    role: 'client',
  },
  {
    email: process.env.TEST_WORKER_EMAIL || 'worker.demo@tohana.local',
    password: process.env.TEST_WORKER_PASSWORD || 'WorkerDemo!2026',
    name: 'Professionnel de démonstration',
    role: 'worker',
  },
];

async function seed() {
  const client = await database.connect();
  try {
    await client.query('BEGIN');
    const ids = {};
    for (const user of demoUsers) {
      const passwordHash = await hashPassword(user.password);
      const result = await client.query(
        `INSERT INTO users (email, password_hash, role, full_name)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (email) DO UPDATE SET
           password_hash = EXCLUDED.password_hash,
           role = EXCLUDED.role,
           full_name = EXCLUDED.full_name,
           is_active = TRUE
         RETURNING id`,
        [user.email.toLowerCase(), passwordHash, user.role, user.name],
      );
      ids[user.role] = result.rows[0].id;
    }

    await client.query(
      `INSERT INTO clients (user_id, accessibility_needs)
       VALUES ($1, 'Compte de démonstration pour les tests')
       ON CONFLICT (user_id) DO NOTHING`,
      [ids.client],
    );
    await client.query(
      `INSERT INTO workers
         (user_id, category, biography, service_area, is_approved, is_available, languages)
       VALUES ($1, 'transport', 'Profil de démonstration pour les tests', 'Antananarivo', TRUE, TRUE, ARRAY['fr', 'mg'])
       ON CONFLICT (user_id) DO UPDATE SET is_approved = TRUE, is_available = TRUE`,
      [ids.worker],
    );
    await client.query('COMMIT');
    console.log('Comptes de démonstration prêts :');
    demoUsers.forEach(({ email, password, role }) => {
      console.log(`- ${role}: ${email} / ${password}`);
    });
    console.log('Changez ces mots de passe avant toute utilisation hors test local.');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

try {
  await seed();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await database.end();
}
