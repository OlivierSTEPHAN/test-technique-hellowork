import type { ChangeFavorite, FavoriteStatus, Offer } from '../../types/offers';
import type { Promotion } from '../../types/promotions';
import { OfferListItem } from './OfferListItem';
import { PromotionCard } from './PromotionCard';

type OfferListProps = {
  offers: Offer[];
  promotion?: Promotion;
  favoriteStatuses: ReadonlyMap<string, FavoriteStatus>;
  onFavoriteChange: ChangeFavorite;
};

export function OfferList({ offers, promotion, favoriteStatuses, onFavoriteChange }: OfferListProps) {
  const promotionIndex = Math.min(3, offers.length);
  const cards = offers.map((offer, index) => {
    const position = promotion && index >= promotionIndex ? index + 1 : index;

    return (
      <OfferListItem
        key={'offer-' + offer.id}
        offer={offer}
        entranceDelay={Math.min(position, 5) * 28}
        favoriteStatus={favoriteStatuses.get(offer.id)}
        onFavoriteChange={onFavoriteChange}
      />
    );
  });

  if (promotion) {
    cards.splice(promotionIndex, 0,
      <PromotionCard key="promotion" promotion={promotion} entranceDelay={promotionIndex * 28} />,
    );
  }

  return <ul className="-mb-3 grid">{cards}</ul>;
}
