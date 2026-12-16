import { useEffect, useId, useRef, useState } from 'react';
import type { ChangeFavorite, FavoriteStatus, Offer } from '../../types/offers';
import { Button } from '../ui/Button';
import { OfferCard } from './OfferCard';

const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
  dateStyle: 'long',
  timeZone: 'Europe/Paris',
});
const rayAngles = [-145, -92, -42, 12, 65, 117, 171];

type OfferListItemProps = {
  offer: Offer;
  entranceDelay: number;
  favoriteStatus?: FavoriteStatus;
  onFavoriteChange: ChangeFavorite;
};

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getPublicOfferUrl(value: string | null) {
  if (!value) {
    return null;
  }

  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
  } catch {
    return null;
  }
}

export function OfferListItem({ offer, entranceDelay, favoriteStatus, onFavoriteChange }: OfferListItemProps) {
  const [expanded, setExpanded] = useState(false);
  const [showBurst, setShowBurst] = useState(false);
  const row = useRef<HTMLLIElement>(null);
  const exitAnimation = useRef<Animation>(null);
  const detailsId = useId();
  const isFavorite = offer.isFavorite;
  const isSaving = favoriteStatus === 'pending';
  const date = new Date(offer.createdAt);
  const dateLabel = Number.isNaN(date.getTime()) ? null : dateFormatter.format(date);
  const offerUrl = getPublicOfferUrl(offer.url);

  useEffect(() => () => exitAnimation.current?.cancel(), []);

  async function animateRemoval() {
    const element = row.current;

    if (!element || prefersReducedMotion()) {
      return;
    }

    const { height } = element.getBoundingClientRect();
    const { paddingBottom } = getComputedStyle(element);
    element.dataset.leaving = '';
    const animation = element.animate([
      { height: `${height}px`, paddingBottom, opacity: 1, transform: 'translateX(0)' },
      { height: '0px', paddingBottom: '0px', opacity: 0, transform: 'translateX(8px)' },
    ], { duration: 280, easing: 'cubic-bezier(0.32, 0, 0.24, 1)', fill: 'forwards' });
    exitAnimation.current = animation;
    await animation.finished;
  }

  async function toggleFavorite() {
    if (!isSaving && await onFavoriteChange(offer.id, !isFavorite, animateRemoval)) {
      setShowBurst(!isFavorite && !prefersReducedMotion());
    }
  }

  return (
    <li ref={row} className="pb-3 data-leaving:pointer-events-none data-leaving:overflow-hidden">
      <OfferCard entranceDelay={entranceDelay}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2>
              <Button
                variant="text"
                aria-expanded={expanded}
                aria-controls={detailsId}
                onClick={() => setExpanded(!expanded)}
              >
                <span className="min-w-0 wrap-anywhere">{offer.title}</span>
                <span
                  aria-hidden="true"
                  className={[
                    'mb-0.5 size-2 shrink-0 border-r-2 border-b-2 border-accent transition-transform',
                    expanded ? 'rotate-225' : 'rotate-45',
                  ].join(' ')}
                />
              </Button>
            </h2>
            <p className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-sm wrap-anywhere text-muted">
              <span className="font-medium text-ink">{offer.company || 'Entreprise non renseignée'}</span>
              <span aria-hidden="true">·</span>
              <span>{offer.location}</span>
            </p>
          </div>
          <Button
            variant="icon"
            className="relative"
            aria-label={'Favori pour ' + offer.title}
            aria-pressed={isFavorite}
            aria-disabled={isSaving || undefined}
            title={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
            onClick={toggleFavorite}
          >
            <span
              aria-hidden="true"
              className={'text-[1.4rem] leading-none' + (isFavorite && showBurst ? ' favorite-heart-pop' : '')}
            >
              {isFavorite ? '♥' : '♡'}
            </span>
            {isFavorite && showBurst && (
              <span aria-hidden="true" className="favorite-burst" onAnimationEnd={() => setShowBurst(false)}>
                {rayAngles.map((angle) => (
                  <span key={angle} className="favorite-ray" style={{ transform: `rotate(${angle}deg)` }} />
                ))}
              </span>
            )}
          </Button>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-5 gap-y-2 border-t border-line pt-3">
          <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 text-sm wrap-anywhere">
            <span className="rounded-full bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent-strong">
              {offer.contract || 'Contrat non renseigné'}
            </span>
            <span className="font-medium text-muted">{offer.salary || 'Salaire non renseigné'}</span>
          </div>
          {dateLabel ? (
            <time className="text-sm text-muted" dateTime={offer.createdAt}>{dateLabel}</time>
          ) : (
            <span className="text-sm text-muted">Date indisponible</span>
          )}
        </div>

        <div id={detailsId} hidden={!expanded} className="mt-4 border-t border-line pt-4">
          <p className="max-w-prose text-sm leading-6 wrap-anywhere whitespace-pre-line text-ink">
            {offer.description || 'Description indisponible.'}
          </p>
          {offerUrl && (
            <a
              href={offerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 rounded-xs text-sm font-semibold text-accent underline underline-offset-4 hover:text-accent-strong focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent"
            >
              Voir l’offre d’origine <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>

        {favoriteStatus === 'error' && (
          <p role="alert" className="mt-3 text-sm text-danger">
            Échec de l’enregistrement du favori. Réessayez.
          </p>
        )}
      </OfferCard>
    </li>
  );
}
