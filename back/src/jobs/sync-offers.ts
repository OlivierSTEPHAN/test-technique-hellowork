import { schedule } from 'node-cron';
import type { FastifyBaseLogger } from 'fastify';
import type { ImportCatalog } from '../types/offers.js';

export function startSynchronization(
  cronExpression: string,
  importCatalog: ImportCatalog,
  log: Pick<FastifyBaseLogger, 'info' | 'error'>,
) {
  const shutdown = new AbortController();
  let running: Promise<void> | undefined;

  function refresh(): Promise<void> | undefined {
    if (shutdown.signal.aborted) {
      return;
    }

    running ??= Promise.resolve()
      .then(() => importCatalog(shutdown.signal))
      .then((result) => {
        if (result) {
          log.info(result, 'Synchronisation des offres terminée');
        }
      })
      .catch((error: unknown) => {
        if (!shutdown.signal.aborted) {
          log.error({ err: error }, 'Échec de la synchronisation des offres');
        }
      })
      .finally(() => {
        running = undefined;
      });

    return running;
  }

  const task = schedule(cronExpression, refresh, { timezone: 'Europe/Paris' });

  return {
    initialRun: refresh(),
    async stop() {
      shutdown.abort();
      await task.destroy();
      await running;
    },
  };
}
