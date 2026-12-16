import type { ReactNode } from 'react';

type OfferCardProps = {
  entranceDelay: number;
  children: ReactNode;
};

export function OfferCard({ entranceDelay, children }: OfferCardProps) {
  return (
    <article
      className="offer-entrance rounded-panel border border-line bg-surface px-4 py-4 shadow-card sm:px-6 sm:py-5"
      style={{ animationDelay: `${entranceDelay}ms` }}
    >
      {children}
    </article>
  );
}
