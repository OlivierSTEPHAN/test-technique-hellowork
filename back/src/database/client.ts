import pg, { type Pool, type QueryResultRow } from 'pg';
import { StorageUnavailableError } from '../errors/storage-unavailable.js';

const unavailableSqlStates = new Set([
  '3D000', // Base absente
  '55P03', // Verrou indisponible
  '57014', // Requête annulée
  '57P01', '57P02', '57P03', '57P05', // Arrêt, redémarrage ou fermeture de session
]);

export function createDatabasePool(connectionString: string | undefined): Pool {
  return new pg.Pool({ connectionString, connectionTimeoutMillis: 1_500 });
}

export async function queryDatabase<Row extends QueryResultRow>(
  pool: Pool,
  text: string,
  values: unknown[] = [],
  timeoutMs = 3_000,
) {
  try {
    const query = { text, values, query_timeout: timeoutMs };
    return await pool.query<Row>(query);
  } catch (error) {
    if (error instanceof pg.DatabaseError) {
      const code = error.code ?? '';
      // Les classes 08, 28 et 53 signalent des problèmes de connexion, d’accès ou de ressources.
      if (!/^(08|28|53)/.test(code) && !unavailableSqlStates.has(code)) {
        throw error;
      }
    }

    throw new StorageUnavailableError(error);
  }
}
