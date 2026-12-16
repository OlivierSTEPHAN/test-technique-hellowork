import { fileURLToPath } from 'node:url';
import { runner } from 'node-pg-migrate';
import type { Pool } from 'pg';

export async function migrate(pool: Pool): Promise<void> {
  const client = await pool.connect();

  try {
    await runner({
      dbClient: client,
      direction: 'up',
      dir: fileURLToPath(new URL('../../migrations/', import.meta.url)),
      migrationsTable: 'schema_migrations',
      checkOrder: true,
      singleTransaction: true,
    });
  } finally {
    client.release();
  }
}
