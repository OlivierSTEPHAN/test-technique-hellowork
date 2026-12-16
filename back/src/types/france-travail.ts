import type { Offer } from './offers.js';

export type FranceTravailCredentials = {
  clientId: string;
  clientSecret: string;
};

export type Listing = { offer: Offer; commune: string | null };
export type RemotePage = { listings: Listing[]; total: number };
export type DateWindow = { start: number; end: number };
