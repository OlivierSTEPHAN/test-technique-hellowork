import type { Pool } from 'pg';
import type { OfferSource } from '../types/offers.js';
import { queryDatabase } from './client.js';

export async function setFavorite(
  pool: Pool,
  source: OfferSource,
  id: string,
  favorite: boolean,
): Promise<boolean> {
  const write = favorite
    ? 'INSERT INTO favorites (source, offer_id) SELECT source, id FROM target ON CONFLICT DO NOTHING'
    : 'DELETE FROM favorites USING target WHERE favorites.source = target.source AND favorites.offer_id = target.id';

  const { rows } = await queryDatabase<{ found: boolean }>(pool, `
    WITH target AS (
      SELECT source, id FROM offers WHERE source = $1 AND id = $2
    ),
    changed AS (${write})
    SELECT EXISTS (SELECT 1 FROM target) AS found
  `, [source, id]);

  return rows[0]!.found;
}
