import Fastify from 'fastify';
import { handleHttpError } from './http/error-handler.js';
import { favoritesRoutes } from './routes/favorites.js';
import { healthRoutes } from './routes/health.js';
import { offersRoutes } from './routes/offers.js';
import type { OffersApi } from './types/http.js';

export function createApp({ source, listOffers, setFavorite, checkStorage }: OffersApi) {
  const app = Fastify({
    logger: true,
    ajv: { customOptions: { coerceTypes: true, removeAdditional: false } },
  });

  app.addHook('onRequest', async (_request, reply) => {
    reply.header('x-hire-olivier', 'true');
  });

  app.setErrorHandler(handleHttpError);
  app.register(healthRoutes, { checkStorage });
  app.register(offersRoutes, { source, listOffers });
  app.register(favoritesRoutes, { setFavorite });

  return app;
}
