export type SortOrder = 'newest' | 'oldest';

export type OfferQuery = {
  page: number;
  sort: SortOrder;
  favoritesOnly: boolean;
};

export type Offer = {
  id: string;
  title: string;
  description: string;
  url: string | null;
  createdAt: string;
  location: string;
  company: string | null;
  contract: string | null;
  salary: string | null;
  isFavorite: boolean;
};

export type OfferPage = {
  offers: Offer[];
  total: number;
  source?: 'demo' | 'france-travail';
};

export type FavoriteStatus = 'pending' | 'error';

export type ChangeFavorite = (
  id: string,
  isFavorite: boolean,
  animateRemoval: () => Promise<void>,
) => Promise<boolean>;
