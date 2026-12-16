import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { StorageUnavailableError } from '../errors/storage-unavailable.js';

export function handleHttpError(error: FastifyError, request: FastifyRequest, reply: FastifyReply) {
  if (error.validation) {
    const issue = error.validation[0];
    const parameter = issue?.params.additionalProperty ?? issue?.instancePath?.slice(1);
    return reply.code(400).send({
      code: 'INVALID_PARAMETERS',
      message: 'Paramètres de requête invalides.',
      parameter: typeof parameter === 'string' && parameter ? parameter : undefined,
    });
  }

  if (error instanceof StorageUnavailableError) {
    request.log.warn({ err: error }, 'Connexion ou requête PostgreSQL indisponible');
    return reply.code(503).send({
      code: 'DATABASE_UNAVAILABLE',
      message: 'Le service des offres est temporairement indisponible.',
    });
  }

  const status = error.statusCode;
  if (status && status >= 400 && status < 500) {
    return reply.code(status).send({ code: 'INVALID_REQUEST', message: 'Requête invalide.' });
  }

  request.log.error({ err: error }, 'Erreur lors du traitement de la requête');
  return reply.code(500).send({ code: 'INTERNAL_ERROR', message: 'Une erreur interne est survenue.' });
}
