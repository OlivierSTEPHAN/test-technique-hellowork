import { useEffect, useRef, useState } from 'react';
import { fetchOffers, OffersHttpError, saveFavorite } from '../api/offers';
import { OFFERS_PER_PAGE } from '../config/offers';
import type { ChangeFavorite, FavoriteStatus, OfferPage, OfferQuery, SortOrder } from '../types/offers';

type LoadResult =
  | { query: OfferQuery; status: 'ready'; page: OfferPage }
  | { query: OfferQuery; status: 'error'; message: string };

type PendingFavorite = { query: OfferQuery; done: Promise<boolean> };

export function useOffers() {
  const [query, setQuery] = useState<OfferQuery>({ page: 1, sort: 'newest', favoritesOnly: false });
  const [loadResult, setLoadResult] = useState<LoadResult>();
  const [favoriteStatuses, setFavoriteStatuses] = useState<ReadonlyMap<string, FavoriteStatus>>(
    () => new Map(),
  );
  const [favoriteRefresh, setFavoriteRefresh] = useState(0);
  const pendingFavorites = useRef(new Map<string, PendingFavorite>());
  const favoriteRevision = useRef(0);
  const filteredRefresh = query.favoritesOnly ? favoriteRefresh : 0;

  useEffect(() => {
    const request = new AbortController();

    async function load() {
      try {
        let revision: number;
        let page: OfferPage;

        // Une écriture confirmée pendant la lecture peut rendre la réponse obsolète.
        do {
          revision = favoriteRevision.current;
          page = await fetchOffers(query, request.signal);

          if (query.favoritesOnly && !request.signal.aborted) {
            // Une carte de la page doit pouvoir terminer sa sortie avant le prochain rendu.
            const updates = [...pendingFavorites.current.values()]
              .filter((pending) => pending.query === query);
            await Promise.all(updates.map(({ done }) => done));
          }
        } while (!request.signal.aborted && revision !== favoriteRevision.current);

        if (request.signal.aborted) {
          return;
        }

        const lastPage = Math.max(1, Math.ceil(page.total / OFFERS_PER_PAGE));

        if (query.page > lastPage) {
          setQuery((current) => current === query ? { ...query, page: lastPage } : current);
          return;
        }

        setLoadResult({ query, status: 'ready', page });
      } catch (error) {
        if (!request.signal.aborted) {
          const unavailable = error instanceof OffersHttpError && [502, 503, 504].includes(error.status);
          const message = unavailable
            ? 'Le service des offres est temporairement indisponible.'
            : 'Impossible de charger les offres.';
          setLoadResult({ query, status: 'error', message });
        }
      }
    }

    void load();
    return () => request.abort();
  }, [query, filteredRefresh]);

  function changePage(page: number) {
    setQuery((current) => ({ ...current, page }));
  }

  function changeSort(sort: SortOrder) {
    setQuery((current) => ({ ...current, page: 1, sort }));
  }

  function changeFavoritesOnly(favoritesOnly: boolean) {
    setQuery((current) => ({ ...current, page: 1, favoritesOnly }));
  }

  function retry() {
    setQuery((current) => ({ ...current }));
  }

  const changeFavorite: ChangeFavorite = async (id, isFavorite, animateRemoval) => {
    if (pendingFavorites.current.has(id)) {
      return false;
    }

    setFavoriteStatuses((current) => new Map(current).set(id, 'pending'));

    async function update() {
      try {
        await saveFavorite(id, isFavorite);
        favoriteRevision.current += 1;

        if (query.favoritesOnly && !isFavorite) {
          await animateRemoval().catch(() => undefined);
        }

        setLoadResult((current) => {
          if (current?.status !== 'ready' || current.query.favoritesOnly) {
            return current;
          }

          const offers = current.page.offers.map((offer) =>
            offer.id === id ? { ...offer, isFavorite } : offer,
          );
          return { ...current, page: { ...current.page, offers } };
        });
        setFavoriteRefresh(favoriteRevision.current);
        setFavoriteStatuses((current) => {
          const next = new Map(current);
          next.delete(id);
          return next;
        });
        return true;
      } catch {
        setFavoriteStatuses((current) => new Map(current).set(id, 'error'));
        return false;
      } finally {
        pendingFavorites.current.delete(id);
      }
    }

    const done = update();
    pendingFavorites.current.set(id, { query, done });
    return done;
  };

  const result = loadResult?.query === query ? loadResult : undefined;

  return { query, result, favoriteStatuses, changePage, changeSort, changeFavoritesOnly, changeFavorite, retry };
}
