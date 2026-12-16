import type { SORT_ORDERS } from '../config/offers.js';

export type OfferSource = 'demo' | 'france-travail';
export type SortOrder = (typeof SORT_ORDERS)[number];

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
};

export type OfferPage = {
  offers: (Offer & { isFavorite: boolean })[];
  total: number;
};

// Le chargeur renvoie le catalogue complet de la source, ou signale un échec.
export type LoadOffers = (signal: AbortSignal) => readonly Offer[] | Promise<readonly Offer[]>;

export type CatalogImportResult = {
  retrieved: number;
  changed: number;
  deactivated: number;
};

export type SnapshotChanges = Pick<CatalogImportResult, 'changed' | 'deactivated'>;
export type ImportOptions = { signal: AbortSignal; waitForLock?: boolean };
export type ImportCatalog = (signal: AbortSignal) => Promise<CatalogImportResult | null>;
