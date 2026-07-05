import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { env } from '../config/env.js';
import { pool } from './pool.js';

const { Client } = pg;
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const TABLES = [
  'enquiries',
  'gallery',
  'reviews',
  'bookings',
  'events',
  'announcements',
  'applications',
  'children',
  'parents',
  'settings',
  'users',
];

/**
 * Ensure the target database exists. Connects to the default `postgres`
 * database to issue CREATE DATABASE when necessary. Silently skips when a
 * DATABASE_URL is used against a managed provider that forbids this.
 */
const ensureDatabase = async () => {
  if (env.database.url) {
    // With a connection string we assume the database already exists
    // (managed providers create it for you).
    return;
  }

  const admin = new Client({
    host: env.database.host,
    port: env.database.port,
    user: env.database.user,
    password: env.database.password,
    database: 'postgres',
  });

  try {
    await admin.connect();
    const { rowCount } = await admin.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [env.database.name],
    );
    if (rowCount === 0) {
      await admin.query(`CREATE DATABASE "${env.database.name}"`);
      console.log(`Created database "${env.database.name}".`);
    }
  } catch (error) {
    console.warn(`Could not verify/create database: ${error.message}`);
  } finally {
    await admin.end().catch(() => {});
  }
};

const run = async () => {
  const reset = process.argv.includes('--reset');

  await ensureDatabase();

  if (reset) {
    console.log('Dropping existing tables...');
    await pool.query(`DROP TABLE IF EXISTS ${TABLES.join(', ')} CASCADE;`);
  }

  const schemaPath = path.resolve(__dirname, 'schema.sql');
  const schema = await fs.readFile(schemaPath, 'utf8');

  console.log('Applying schema...');
  await pool.query(schema);
  console.log('Migration complete.');
};

run()
  .then(() => pool.end())
  .then(() => process.exit(0))
  .catch(async (error) => {
    console.error('Migration failed:', error.message);
    await pool.end().catch(() => {});
    process.exit(1);
  });
