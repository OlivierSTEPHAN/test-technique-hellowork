import type { FastifyPluginAsync } from 'fastify';
import type { FavoriteParams, OffersApi } from '../types/http.js';

export const favoritesRoutes: FastifyPluginAsync<Pick<OffersApi, 'setFavorite'>> =
  async (app, { setFavorite }) => {
    app.route<{ Params: FavoriteParams }>({
      method: ['PUT', 'DELETE'],
      url: '/api/offers/:id/favorite',
      schema: {
        params: {
          type: 'object',
          additionalProperties: false,
          required: ['id'],
          properties: { id: { type: 'string', minLength: 1, pattern: '^[^\\s\\x00-\\x1f\\x7f]+$' } },
        },
      },
      async handler(request, reply) {
        const found = await setFavorite(request.params.id, request.method === 'PUT');

        if (!found) {
          return reply.code(404).send({ code: 'OFFER_NOT_FOUND', message: 'Offre introuvable.' });
        }

        return reply.code(204).send();
      },
    });
  };
