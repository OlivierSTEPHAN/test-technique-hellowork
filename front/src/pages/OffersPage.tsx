import { useRef } from 'react';
import { OfferList } from '../components/offers/OfferList';
import { OffersToolbar } from '../components/offers/OffersToolbar';
import { Button } from '../components/ui/Button';
import { Pagination } from '../components/ui/Pagination';
import { OFFERS_PER_PAGE } from '../config/offers';
import { promotionsByPage } from '../config/promotions';
import { useOffers } from '../hooks/useOffers';

export function OffersPage() {
  const {
    query, result, favoriteStatuses, changePage, changeSort, changeFavoritesOnly, changeFavorite, retry,
  } = useOffers();
  const heading = useRef<HTMLHeadingElement>(null);
  const page = result?.status === 'ready' ? result.page : null;
  const total = page?.total ?? 0;
  function navigateToPage(nextPage: number) {
    changePage(nextPage);
    heading.current?.focus();
  }

  return (
    <main className="mx-auto w-full max-w-4xl px-4 pt-10 pb-12 sm:px-8 sm:pt-14">
      <header className="border-b border-line pb-6 sm:pb-7">
        <h1
          ref={heading}
          tabIndex={-1}
          className="text-4xl leading-[1.1] font-semibold tracking-[-0.045em] text-ink focus:outline-none sm:text-5xl"
        >
          Offres d’emploi à Rennes
        </h1>
      </header>

      <section aria-label="Offres d’emploi" className="pt-4 sm:pt-5">
        <OffersToolbar
          total={total}
          source={page?.source}
          sort={query.sort}
          favoritesOnly={query.favoritesOnly}
          onSortChange={changeSort}
          onFavoritesOnlyChange={changeFavoritesOnly}
        />

        {result === undefined && (
          <p role="status" className="rounded-panel border border-line bg-surface px-5 py-8 text-muted">
            Chargement des offres…
          </p>
        )}

        {result?.status === 'error' && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-panel border border-line bg-surface px-5 py-6">
            <p role="alert" className="text-danger">{result.message}</p>
            <Button onClick={retry}>Réessayer</Button>
          </div>
        )}

        {page && (page.offers.length === 0 ? (
          <p className="rounded-panel border border-line bg-surface px-5 py-8 text-muted">
            {query.favoritesOnly ? 'Aucune offre en favori.' : 'Aucune offre disponible à Rennes.'}
          </p>
        ) : (
          <OfferList
            offers={page.offers}
            promotion={query.favoritesOnly ? undefined : promotionsByPage[query.page]}
            favoriteStatuses={favoriteStatuses}
            onFavoriteChange={changeFavorite}
          />
        ))}

        {page && (
          <Pagination
            ariaLabel="Pagination des offres"
            page={query.page}
            pageCount={Math.ceil(total / OFFERS_PER_PAGE)}
            onChange={navigateToPage}
          />
        )}
      </section>
    </main>
  );
}
