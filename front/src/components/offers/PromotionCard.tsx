import { useId } from 'react';
import type { Promotion } from '../../types/promotions';
import { OfferCard } from './OfferCard';

const linkStyle = 'inline-flex items-center gap-1.5 rounded-xs text-sm font-semibold text-accent underline underline-offset-4 hover:text-accent-strong focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent';

type PromotionCardProps = {
  promotion: Promotion;
  entranceDelay: number;
};

export function PromotionCard({ promotion, entranceDelay }: PromotionCardProps) {
  const donationId = useId();
  const { action } = promotion;

  return (
    <li className="pb-3">
      <OfferCard entranceDelay={entranceDelay}>
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-lg leading-snug font-semibold tracking-tight text-ink">
              {promotion.title}
            </h2>
            <p className="mt-1 text-sm leading-6 text-muted">{promotion.description}</p>
          </div>
          <img
            src={promotion.image}
            alt={promotion.imageAlt}
            width={96}
            height={96}
            loading="lazy"
            decoding="async"
            className="size-20 shrink-0 rounded-control bg-canvas object-cover object-top sm:size-24"
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-5 gap-y-2 border-t border-line pt-3">
          <span className="rounded-full bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent-strong">
            Promotion
          </span>
          {action?.kind === 'external' && (
            <a href={action.href} target="_blank" rel="noopener noreferrer" className={linkStyle}>
              {action.label} <span aria-hidden="true">↗</span>
            </a>
          )}
          {action?.kind === 'donation' && (
            <a href={`#${donationId}`} className={linkStyle}>{action.label}</a>
          )}
        </div>
        {action?.kind === 'donation' && (
          <p id={donationId} tabIndex={-1} className="mt-3 hidden rounded-control bg-accent-soft px-3 py-2 text-sm text-accent-strong target:block">
            {action.confirmation}
          </p>
        )}
      </OfferCard>
    </li>
  );
}
