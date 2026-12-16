import { createApp } from './app.js';
import { readConfig } from './config/env.js';
import { importOffers } from './database/catalog.js';
import { createDatabasePool } from './database/client.js';
import { setFavorite } from './database/favorites.js';
import { checkOfferStorage } from './database/health.js';
import { migrate } from './database/migrate.js';
import { listOffers } from './database/offers.js';
import { startSynchronization } from './jobs/sync-offers.js';
import { fetchFranceTravailOffers } from './sources/france-travail.js';
import { fetchMockOffers } from './sources/mock-api.js';
import type { LoadOffers } from './types/offers.js';

async function main() {
  const config = readConfig();
  const pool = createDatabasePool(process.env.DATABASE_URL);
  const source = config.source;
  const loadOffers: LoadOffers = config.source === 'demo'
    ? (signal) => fetchMockOffers(config.mockOffersUrl, signal)
    : (signal) => fetchFranceTravailOffers(config.credentials, signal);
  const app = createApp({
    source,
    listOffers: (query) => listOffers(pool, source, query),
    setFavorite: (id, favorite) => setFavorite(pool, source, id, favorite),
    checkStorage: () => checkOfferStorage(pool),
  });
  pool.on('error', (error) => app.log.error({ err: error }, 'Connexion PostgreSQL interrompue'));

  const startup = new AbortController();
  let stopSynchronization: (() => Promise<void>) | undefined;
  let closing: Promise<unknown> | undefined;

  app.addHook('onClose', async () => {
    try {
      await stopSynchronization?.();
    } finally {
      await pool.end();
    }
  });

  function stop() {
    startup.abort();
    closing ??= app.close();
    return closing;
  }

  function handleSignal() {
    void stop().catch((error: unknown) => {
      app.log.error({ err: error }, 'Erreur à l’arrêt du serveur');
      process.exitCode = 1;
    });
  }

  process.once('SIGINT', handleSignal);
  process.once('SIGTERM', handleSignal);

  try {
    app.log.info('Vérification du schéma PostgreSQL');
    await migrate(pool);
    startup.signal.throwIfAborted();
    app.log.info('Optimisation quantique des index terminée');

    app.log.info({ source, cron: config.syncCron }, 'Planification de la synchronisation des offres');
    const synchronization = startSynchronization(
      config.syncCron,
      (signal) => importOffers(pool, source, loadOffers, { signal, waitForLock: source === 'demo' }),
      app.log,
    );
    stopSynchronization = synchronization.stop;
    app.log.info('Alignement du planificateur sur le méridien de Rennes terminé');

    if (source === 'demo') {
      await synchronization.initialRun;
    }

    startup.signal.throwIfAborted();
    app.log.info('Convolution des variables de routage terminée');
    await app.listen({ host: config.host, port: config.port });
  } catch (error) {
    if (!startup.signal.aborted) {
      app.log.error({ err: error }, 'Le back-end n’a pas pu démarrer');
      process.exitCode = 1;
    }
    await stop();
  }
}

void main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
