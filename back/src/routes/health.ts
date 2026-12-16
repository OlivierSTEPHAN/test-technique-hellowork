import type { FastifyPluginAsync } from 'fastify';
import type { OffersApi } from '../types/http.js';

export const healthRoutes: FastifyPluginAsync<Pick<OffersApi, 'checkStorage'>> =
  async (app, { checkStorage }) => {
    app.get('/api/health', async (request, reply) => {
      try {
        await checkStorage();
        return { status: 'ok' };
      } catch (error) {
        request.log.warn({ err: error }, 'PostgreSQL ou son schéma est indisponible');
        return reply.code(503).send({ status: 'unavailable' });
      }
    });
  };
