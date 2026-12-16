import { validate } from 'node-cron';
import type { AppConfig } from '../types/config.js';

export function readConfig(env = process.env): AppConfig {
  const source = env.OFFER_SOURCE ?? 'demo';
  const host = env.HOST ?? '127.0.0.1';
  const port = Number(env.PORT ?? '3001');
  const syncCron = env.SYNC_CRON ?? '0 0 * * *';

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT doit être un port TCP valide.');
  }

  if (!validate(syncCron)) {
    throw new Error('SYNC_CRON doit contenir une expression cron valide.');
  }

  if (source === 'demo') {
    const mockOffersUrl = URL.parse(env.MOCK_OFFERS_URL ?? 'http://127.0.0.1:3002/offers');

    if (!mockOffersUrl || !['http:', 'https:'].includes(mockOffersUrl.protocol)) {
      throw new Error('MOCK_OFFERS_URL doit contenir l’URL HTTP(S) du catalogue de démonstration.');
    }

    return { source, host, port, syncCron, mockOffersUrl };
  }

  if (source !== 'france-travail') {
    throw new Error('OFFER_SOURCE doit valoir demo ou france-travail.');
  }

  const clientId = env.FRANCE_TRAVAIL_CLIENT_ID?.trim();
  const clientSecret = env.FRANCE_TRAVAIL_CLIENT_SECRET;

  if (!clientId || !clientSecret?.trim()) {
    throw new Error('Les identifiants France Travail sont requis pour activer la synchronisation.');
  }

  return { source, host, port, syncCron, credentials: { clientId, clientSecret } };
}
