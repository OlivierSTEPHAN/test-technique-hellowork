import type { FastifyPluginAsync } from 'fastify';
import { OFFERS_PER_PAGE, SORT_ORDERS } from '../config/offers.js';
import type { OffersApi } from '../types/http.js';
import type { OfferQuery } from '../types/offers.js';

export const offersRoutes: FastifyPluginAsync<Pick<OffersApi, 'source' | 'listOffers'>> =
  async (app, { source, listOffers }) => {
    app.get<{ Querystring: Partial<OfferQuery> }>('/api/offers', {
      schema: {
        querystring: {
          type: 'object',
          additionalProperties: false,
          properties: {
            page: { type: 'integer', minimum: 1, maximum: Math.floor(Number.MAX_SAFE_INTEGER / OFFERS_PER_PAGE) },
            sort: { type: 'string', enum: SORT_ORDERS },
            favoritesOnly: { type: 'boolean' },
          },
        },
      },
    }, async (request) => {
      const { page = 1, sort = 'newest', favoritesOnly = false } = request.query;
      return { ...(await listOffers({ page, sort, favoritesOnly })), source };
    });
  };
