import type { OfferPage, OfferQuery } from '../types/offers';

export class OffersHttpError extends Error {
  constructor(readonly status: number) {
    super('La requête d’offres a échoué.');
    this.name = 'OffersHttpError';
  }
}

export async function fetchOffers(query: OfferQuery, signal: AbortSignal): Promise<OfferPage> {
  const params = new URLSearchParams({ page: String(query.page), sort: query.sort });

  if (query.favoritesOnly) {
    params.set('favoritesOnly', 'true');
  }

  const response = await fetch('/api/offers?' + params, { signal });

  if (!response.ok) {
    throw new OffersHttpError(response.status);
  }

  const page: OfferPage = await response.json();

  if (!page || !Array.isArray(page.offers) || !Number.isInteger(page.total) || page.total < 0) {
    throw new Error('Réponse de la liste des offres invalide.');
  }

  return page;
}

export async function saveFavorite(id: string, isFavorite: boolean): Promise<void> {
  const response = await fetch('/api/offers/' + encodeURIComponent(id) + '/favorite', {
    method: isFavorite ? 'PUT' : 'DELETE',
  });

  if (!response.ok) {
    throw new OffersHttpError(response.status);
  }
}
