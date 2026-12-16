import { setTimeout as sleep } from 'node:timers/promises';
import type { DateWindow, FranceTravailCredentials, Listing, RemotePage } from '../types/france-travail.js';
import type { Offer } from '../types/offers.js';

const TOKEN_URL = 'https://entreprise.francetravail.fr/connexion/oauth2/access_token?realm=/partenaire';
const SEARCH_URL = 'https://api.francetravail.io/partenaire/offresdemploi/v2/offres/search';
const RENNES_CODE = '35238';
const MAX_RANGE_START = 1000;
const MAX_RESULTS = 1150;
const REMOTE_PAGE_SIZE = 150;
const SEARCH_INTERVAL_MS = 350;

function record(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {};
}

function text(value: unknown): string | null {
  return typeof value === 'string' ? value.trim() || null : null;
}

function toListing(value: unknown): Listing {
  const data = record(value);
  const id = text(data.id);
  const title = text(data.intitule);
  const createdAt = Date.parse(text(data.dateCreation) ?? '');

  if (!id || !title || !Number.isFinite(createdAt)) {
    throw new Error('Une offre France Travail est dépourvue d’identifiant, de titre ou de date valide.');
  }

  const place = record(data.lieuTravail);
  const salary = record(data.salaire);

  return {
    commune: text(place.commune),
    offer: {
      id,
      title,
      description: text(data.description) ?? '',
      url: text(record(data.origineOffre).urlOrigine),
      createdAt: new Date(createdAt).toISOString(),
      location: text(place.libelle) ?? 'Rennes',
      company: text(record(data.entreprise).nom),
      contract: text(data.typeContratLibelle) ?? text(data.typeContrat),
      salary: text(salary.libelle) ?? text(salary.commentaire),
    },
  };
}

function toApiDate(seconds: number): string {
  return new Date(seconds * 1000).toISOString().replace('.000Z', 'Z');
}

function readTotal(response: Response, start: number, end: number, count: number): number {
  const range = response.headers.get('content-range')?.trim();

  if (!range && response.status === 200 && start === 0 && count <= end + 1) {
    return count;
  }

  const match = /^(?:\S+\s+)?(\d+)-(\d+)\/(\d+)$/.exec(range ?? '');
  const first = Number(match?.[1]);
  const last = Number(match?.[2]);
  const total = Number(match?.[3]);

  if (first !== start || last > end || last - first + 1 !== count ||
      count === 0 || !Number.isSafeInteger(total) || last >= total) {
    throw new Error('Pagination France Travail incomplète ou incohérente.');
  }

  return total;
}

export async function fetchFranceTravailOffers(
  credentials: FranceTravailCredentials,
  signal: AbortSignal,
  request: typeof fetch = fetch,
): Promise<Offer[]> {
  const requestSignal = () => AbortSignal.any([signal, AbortSignal.timeout(15_000)]);
  const tokenResponse = await request(TOKEN_URL, {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: credentials.clientId,
      client_secret: credentials.clientSecret,
      scope: 'api_offresdemploiv2 o2dsoffre',
    }),
    signal: requestSignal(),
    redirect: 'error',
  });

  if (!tokenResponse.ok) {
    throw new Error('Authentification France Travail refusée (HTTP ' + tokenResponse.status + ').');
  }

  const token = text(record(await tokenResponse.json()).access_token);

  if (!token) {
    throw new Error('Jeton France Travail absent de la réponse.');
  }

  const cutoff = Math.ceil(Date.now() / 1000);
  let nextRequestAt = 0;
  const catalog = new Map<string, Listing>();

  async function readPage(start: number, window?: DateWindow): Promise<RemotePage> {
    const wait = nextRequestAt - Date.now();

    if (wait > 0) {
      await sleep(wait, undefined, { signal });
    }

    const limit = start < MAX_RANGE_START ? MAX_RANGE_START - 1 : MAX_RESULTS - 1;
    const end = Math.min(start + REMOTE_PAGE_SIZE - 1, limit);
    const url = new URL(SEARCH_URL);
    url.searchParams.set('commune', RENNES_CODE);
    url.searchParams.set('distance', '0');
    url.searchParams.set('sort', '1');
    url.searchParams.set('range', start + '-' + end);

    if (window) {
      url.searchParams.set('minCreationDate', toApiDate(window.start));
      url.searchParams.set('maxCreationDate', toApiDate(window.end));
    }

    nextRequestAt = Date.now() + SEARCH_INTERVAL_MS;
    const response = await request(url, {
      headers: { authorization: 'Bearer ' + token, accept: 'application/json' },
      signal: requestSignal(),
      redirect: 'error',
    });

    if (response.status === 204 && start === 0) {
      return { listings: [], total: 0 };
    }

    if (response.status !== 200 && response.status !== 206) {
      throw new Error('Recherche France Travail interrompue (HTTP ' + response.status + ').');
    }

    const results = record(await response.json()).resultats;

    if (!Array.isArray(results)) {
      throw new Error('Résultats France Travail absents de la réponse.');
    }

    return {
      total: readTotal(response, start, end, results.length),
      listings: results.map(toListing),
    };
  }

  async function collect(first: RemotePage, window?: DateWindow): Promise<void> {
    if (first.total > MAX_RESULTS) {
      const start = window?.start ?? 0;
      const end = window?.end ?? cutoff;
      const middle = Math.floor((start + end) / 2);

      if (middle <= start || middle >= end) {
        throw new Error('Trop d’offres France Travail dans une même fenêtre de création.');
      }

      // L’instant commun évite de perdre des offres à la frontière des deux recherches.
      for (const part of [{ start, end: middle }, { start: middle, end }]) {
        await collect(await readPage(0, part), part);
      }

      return;
    }

    const listings = first.listings.slice();

    while (listings.length < first.total) {
      const next = await readPage(listings.length, window);

      if (next.total !== first.total || next.listings.length === 0) {
        throw new Error('Le catalogue France Travail a changé pendant la récupération.');
      }

      listings.push(...next.listings);
    }

    if (new Set(listings.map(({ offer }) => offer.id)).size !== first.total) {
      throw new Error('La pagination France Travail a renvoyé un catalogue incomplet.');
    }

    for (const listing of listings) {
      catalog.set(listing.offer.id, listing);
    }
  }

  const first = await readPage(0);
  await collect(first);

  if (catalog.size !== first.total) {
    throw new Error('Le découpage du catalogue France Travail n’a pas restitué toutes les offres.');
  }

  return [...catalog.values()]
    .filter(({ commune }) => commune === null || commune === RENNES_CODE)
    .map(({ offer }) => offer);
}
