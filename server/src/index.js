import { createApp } from './app.js';
import { env } from './config/env.js';
import { pool } from './db/pool.js';

const app = createApp();

const server = app.listen(env.port, () => {
  console.log(`Totally Kids API listening on http://localhost:${env.port}`);
  console.log(`Environment: ${env.nodeEnv}`);
});

const shutdown = async (signal) => {
  console.log(`\n${signal} received, shutting down gracefully...`);
  server.close(async () => {
    await pool.end().catch(() => {});
    process.exit(0);
  });
  // Force-exit if connections do not drain promptly.
  setTimeout(() => process.exit(1), 10_000).unref();
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
