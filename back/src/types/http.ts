import type { OfferPage, OfferQuery, OfferSource } from './offers.js';

export type FavoriteParams = { id: string };

export type OffersApi = {
  source: OfferSource;
  listOffers: (query: OfferQuery) => Promise<OfferPage>;
  setFavorite: (id: string, favorite: boolean) => Promise<boolean>;
  checkStorage: () => Promise<void>;
};
