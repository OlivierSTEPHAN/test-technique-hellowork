import type { OfferPage, SortOrder } from '../../types/offers';
import { Button } from '../ui/Button';

const numberFormatter = new Intl.NumberFormat('fr-FR');

type OffersToolbarProps = {
  total: number;
  source?: OfferPage['source'];
  sort: SortOrder;
  favoritesOnly: boolean;
  onSortChange: (sort: SortOrder) => void;
  onFavoritesOnlyChange: (favoritesOnly: boolean) => void;
};

export function OffersToolbar({
  total, source, sort, favoritesOnly, onSortChange, onFavoritesOnlyChange,
}: OffersToolbarProps) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <div className="text-sm" role="status">
        {total > 0 && (
          <p className="font-medium text-ink">
            {numberFormatter.format(total)} {total === 1 ? 'offre' : 'offres'}
          </p>
        )}
        {source === 'demo' && <p className="text-muted">Données de démonstration</p>}
      </div>
      <div className="ml-auto flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button
          aria-pressed={favoritesOnly}
          onClick={() => onFavoritesOnlyChange(!favoritesOnly)}
        >
          Favoris uniquement
        </Button>
        <label className="flex flex-wrap items-center gap-2 text-sm font-medium text-muted">
          Trier par date
          <select
            value={sort}
            onChange={(event) => onSortChange(event.currentTarget.value === 'oldest' ? 'oldest' : 'newest')}
            className="min-h-11 appearance-auto rounded-control border border-control bg-surface px-3 py-2 text-ink focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent"
          >
            <option value="newest">Plus récentes</option>
            <option value="oldest">Plus anciennes</option>
          </select>
        </label>
      </div>
    </div>
  );
}
