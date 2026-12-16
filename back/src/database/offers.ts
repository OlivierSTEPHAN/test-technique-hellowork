import type { Pool } from 'pg';
import { OFFERS_PER_PAGE } from '../config/offers.js';
import type { OfferPage, OfferQuery, OfferSource } from '../types/offers.js';
import { queryDatabase } from './client.js';

export async function listOffers(
  pool: Pool,
  source: OfferSource,
  { page, sort, favoritesOnly }: OfferQuery,
): Promise<OfferPage> {
  const direction = sort === 'oldest' ? 'ASC' : 'DESC';
  const offset = (page - 1) * OFFERS_PER_PAGE;
  const { rows } = await queryDatabase<OfferPage>(pool, `
    WITH matching_offers AS NOT MATERIALIZED (
      SELECT o.id, o.title, o.description, o.url, o.created_at AS "createdAt",
             o.location, o.company, o.contract, o.salary,
             f.offer_id IS NOT NULL AS "isFavorite"
      FROM offers o
      LEFT JOIN favorites f ON f.source = o.source AND f.offer_id = o.id
      WHERE o.source = $1 AND o.active AND (NOT $4::boolean OR f.offer_id IS NOT NULL)
    ), page AS (
      SELECT *
      FROM matching_offers
      ORDER BY "createdAt" ${direction}, id ${direction}
      LIMIT $2 OFFSET $3
    )
    SELECT (SELECT count(*)::integer FROM matching_offers) AS total,
           COALESCE(
             (SELECT json_agg(page ORDER BY "createdAt" ${direction}, id ${direction}) FROM page),
             '[]'::json
           ) AS offers
  `, [source, OFFERS_PER_PAGE, offset, favoritesOnly]);

  return rows[0]!;
}
