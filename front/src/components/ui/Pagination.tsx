import { Button } from './Button';

type PaginationProps = {
  ariaLabel: string;
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
};

export function Pagination({ ariaLabel, page, pageCount, onChange }: PaginationProps) {
  if (pageCount <= 1) {
    return null;
  }

  return (
    <nav
      aria-label={ariaLabel}
      className="mt-7 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-5"
    >
      <Button disabled={page === 1} onClick={() => onChange(page - 1)}>
        Précédente
      </Button>
      <span className="text-sm font-medium whitespace-nowrap text-muted">
        Page {page} sur {pageCount}
      </span>
      <Button variant="primary" disabled={page === pageCount} onClick={() => onChange(page + 1)}>
        Suivante
      </Button>
    </nav>
  );
}
