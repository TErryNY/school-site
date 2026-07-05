import pg from 'pg';
import { env } from '../config/env.js';

const { Pool } = pg;

// Prefer a full connection string when supplied, otherwise assemble one
// from the individual PG* variables.
const poolConfig = env.database.url
  ? { connectionString: env.database.url }
  : {
      host: env.database.host,
      port: env.database.port,
      user: env.database.user,
      password: env.database.password,
      database: env.database.name,
    };

export const pool = new Pool({
  ...poolConfig,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
});

pool.on('error', (err) => {
  // Keep the process alive but make connection issues visible.
  console.error('Unexpected PostgreSQL pool error:', err.message);
});

/**
 * Run a parameterised query against the pool.
 * @param {string} text SQL text with $1, $2 placeholders.
 * @param {Array<unknown>} [params] Query parameters.
 */
export const query = (text, params) => pool.query(text, params);

/**
 * Run a set of statements inside a single transaction.
 * @param {(client: import('pg').PoolClient) => Promise<T>} callback
 * @returns {Promise<T>}
 * @template T
 */
export const withTransaction = async (callback) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};
