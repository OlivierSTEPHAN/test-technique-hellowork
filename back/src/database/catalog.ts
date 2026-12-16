import type { Pool, PoolClient } from 'pg';
import type {
  CatalogImportResult, ImportOptions, LoadOffers, Offer, OfferSource, SnapshotChanges,
} from '../types/offers.js';

const catalogLockIds = { demo: 0, 'france-travail': 1 } satisfies Record<OfferSource, number>;

export async function importOffers(
  pool: Pool,
  source: OfferSource,
  loadOffers: LoadOffers,
  { signal: shutdown, waitForLock = false }: ImportOptions,
): Promise<CatalogImportResult | null> {
  shutdown.throwIfAborted();
  const client = await pool.connect();
  const databaseFailure = new AbortController();
  const handleDatabaseError = (error: Error) => databaseFailure.abort(error);
  client.on('error', handleDatabaseError);

  try {
    const signal = AbortSignal.any([shutdown, databaseFailure.signal]);
    signal.throwIfAborted();
    const lockQuery = {
      text: waitForLock
        ? 'SELECT pg_advisory_lock(35238, $1)'
        : 'SELECT pg_try_advisory_lock(35238, $1) AS acquired',
      values: [catalogLockIds[source]],
      query_timeout: 5_000,
    };
    const { rows } = await client.query<{ acquired: boolean }>(lockQuery);

    if (!waitForLock && !rows[0]?.acquired) {
      return null;
    }

    signal.throwIfAborted();
    const offers = await loadOffers(signal);
    signal.throwIfAborted();
    return { retrieved: offers.length, ...(await applySnapshot(client, source, offers)) };
  } finally {
    // Le verrou couvre la récupération et l’écriture. Il est rendu à la fermeture de la session.
    client.release(true);
    client.off('error', handleDatabaseError);
  }
}

async function applySnapshot(
  database: PoolClient,
  source: OfferSource,
  offers: readonly Offer[],
): Promise<SnapshotChanges> {
  const { rows } = await database.query<SnapshotChanges>(`
    WITH incoming AS (
      SELECT * FROM jsonb_to_recordset($2::jsonb) AS item (
        id text, title text, description text, url text, "createdAt" timestamptz,
        location text, company text, contract text, salary text
      )
    ),
    upserted AS (
      INSERT INTO offers (source, id, title, description, url, created_at, location, company, contract, salary)
      SELECT $1, id, title, description, url, "createdAt", location, company, contract, salary FROM incoming
      ON CONFLICT (source, id) DO UPDATE SET
        title = EXCLUDED.title,
        description = EXCLUDED.description,
        url = EXCLUDED.url,
        created_at = EXCLUDED.created_at,
        location = EXCLUDED.location,
        company = EXCLUDED.company,
        contract = EXCLUDED.contract,
        salary = EXCLUDED.salary,
        active = true
      WHERE NOT offers.active OR
        (offers.title, offers.description, offers.url, offers.created_at,
         offers.location, offers.company, offers.contract, offers.salary)
        IS DISTINCT FROM
        (EXCLUDED.title, EXCLUDED.description, EXCLUDED.url, EXCLUDED.created_at,
         EXCLUDED.location, EXCLUDED.company, EXCLUDED.contract, EXCLUDED.salary)
      RETURNING id
    ),
    deactivated AS (
      UPDATE offers SET active = false
      WHERE source = $1 AND active AND NOT EXISTS (
        SELECT 1 FROM incoming WHERE incoming.id = offers.id
      )
      RETURNING id
    )
    SELECT (SELECT count(*)::integer FROM upserted) AS changed,
           (SELECT count(*)::integer FROM deactivated) AS deactivated
  `, [source, JSON.stringify(offers)]);

  return rows[0]!;
}
