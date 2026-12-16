import type { Offer } from '../types/offers.js';

function isOffer(value: unknown): value is Offer {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const { id, title, description, url, createdAt, location, company, contract, salary } =
    value as Record<string, unknown>;
  const link = typeof url === 'string' ? URL.parse(url) : null;

  return [id, title, location].every((field) => typeof field === 'string' && field.trim() !== '') &&
    typeof description === 'string' &&
    typeof createdAt === 'string' && Number.isFinite(Date.parse(createdAt)) &&
    (url === null || link?.protocol === 'http:' || link?.protocol === 'https:') &&
    [company, contract, salary].every((field) => field === null || typeof field === 'string');
}

export async function fetchMockOffers(url: URL, signal: AbortSignal): Promise<Offer[]> {
  const response = await fetch(url, {
    headers: { accept: 'application/json' },
    redirect: 'error',
    signal: AbortSignal.any([signal, AbortSignal.timeout(5_000)]),
  });

  if (response.status !== 200) {
    throw new Error(`L’API de démonstration a répondu avec le statut HTTP ${response.status}.`);
  }

  const body: unknown = await response.json();

  if (typeof body !== 'object' || body === null || !('offers' in body) ||
      !Array.isArray(body.offers) || !body.offers.every(isOffer)) {
    throw new Error('Le catalogue de l’API de démonstration est invalide.');
  }

  if (new Set(body.offers.map(({ id }) => id)).size !== body.offers.length) {
    throw new Error('L’API de démonstration a renvoyé des identifiants en double.');
  }

  return body.offers;
}
