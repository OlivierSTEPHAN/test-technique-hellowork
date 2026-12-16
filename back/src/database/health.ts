import type { Pool } from 'pg';
import { queryDatabase } from './client.js';

export async function checkOfferStorage(pool: Pool): Promise<void> {
  // La disponibilité dépend des deux tables, même lorsqu’elles sont vides.
  await queryDatabase(pool, 'SELECT 1 FROM offers CROSS JOIN favorites LIMIT 0', [], 1_000);
}
