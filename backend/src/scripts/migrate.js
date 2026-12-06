import { readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { database } from '../config/database.js';
import { environment } from '../config/environment.js';

const migrationsDirectory = fileURLToPath(new URL('../../../database/migrations/', import.meta.url));

async function runMigrations() {
  if (!environment.databaseUrl) {
    throw new Error('DATABASE_URL must be configured before running migrations.');
  }

  const client = await database.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        name TEXT PRIMARY KEY,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    const files = (await readdir(migrationsDirectory))
      .filter((name) => /^\d{3}_[\w-]+\.sql$/.test(name))
      .sort();

    for (const name of files) {
      const sql = await readFile(path.join(migrationsDirectory, name), 'utf8');
      if (!sql.replace(/--.*$/gm, '').trim()) continue;

      const applied = await client.query(
        'SELECT 1 FROM schema_migrations WHERE name = $1',
        [name],
      );
      if (applied.rowCount) continue;

      let transactionStarted = false;
      try {
        await client.query('BEGIN');
        transactionStarted = true;
        await client.query(sql);
        await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [name]);
        await client.query('COMMIT');
        transactionStarted = false;
        console.log(`Migration appliquée : ${name}`);
      } catch (error) {
        if (transactionStarted) await client.query('ROLLBACK');
        throw new Error(`Échec de la migration ${name}.`, { cause: error });
      }
    }
  } finally {
    client.release();
  }
}

try {
  await runMigrations();
  console.log('Migrations terminées.');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await database.end();
}
