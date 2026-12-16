import type { FranceTravailCredentials } from './france-travail.js';

export type AppConfig = { host: string; port: number; syncCron: string } & (
  | { source: 'demo'; mockOffersUrl: URL }
  | { source: 'france-travail'; credentials: FranceTravailCredentials }
);
