import type { ComponentProps } from 'react';

const variants = {
  primary: 'min-h-11 justify-center rounded-control bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-strong',
  secondary: 'min-h-11 justify-center rounded-control border border-control bg-surface px-4 py-2 text-sm font-semibold text-ink hover:border-accent hover:bg-accent-soft aria-pressed:border-accent aria-pressed:bg-accent-soft aria-pressed:text-accent-strong',
  icon: 'size-11 shrink-0 justify-center rounded-control border border-control bg-surface text-accent hover:border-accent hover:bg-accent-soft aria-pressed:border-accent aria-pressed:bg-accent-soft',
  text: 'max-w-full justify-start rounded-xs text-left text-lg leading-snug font-semibold tracking-tight text-ink hover:text-accent',
} as const;

type ButtonProps = ComponentProps<'button'> & {
  variant?: keyof typeof variants;
};

export function Button({
  variant = 'secondary',
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  const baseClass = 'inline-flex items-center gap-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-wait aria-disabled:opacity-60';

  return (
    <button
      {...props}
      type={type}
      className={[baseClass, variants[variant], className].join(' ')}
    />
  );
}
