import { Link } from 'react-router-dom';
import { cn } from '../../lib/format';

interface LogoProps {
  /** "light" renders cream text for dark backgrounds. */
  tone?: 'dark' | 'light';
  className?: string;
  withLink?: boolean;
  compact?: boolean;
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={cn('size-10', className)} aria-hidden="true">
      <rect width="48" height="48" rx="14" className="fill-clay-600" />
      <path
        d="M11.5 38V23.2C11.5 16.1 17.1 10.5 24 10.5s12.5 5.6 12.5 12.7V38h-6.2V24.1c0-4.2-2.8-7.5-6.3-7.5s-6.3 3.3-6.3 7.5V38z"
        className="fill-cream-50"
      />
      <path
        d="M24 21.6c3 2.8 4.5 5.4 4.5 7.8 0 2.7-2 4.8-4.5 4.8s-4.5-2.1-4.5-4.8c0-2.4 1.5-5 4.5-7.8z"
        className="fill-saffron-500"
      />
    </svg>
  );
}

export function Logo({ tone = 'dark', className, withLink = true, compact = false }: LogoProps) {
  const content = (
    <span className={cn('inline-flex items-center gap-3', className)}>
      <LogoMark className="size-10 shrink-0 sm:size-11" />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              'font-display text-[19px] font-semibold tracking-[-0.02em] sm:text-[21px]',
              tone === 'light' ? 'text-cream-50' : 'text-espresso-900',
            )}
          >
            Chiranjeevi
          </span>
          <span
            className={cn(
              'mt-1 text-[9.5px] font-bold tracking-[0.36em] uppercase sm:text-[10px]',
              tone === 'light' ? 'text-saffron-400' : 'text-clay-600',
            )}
          >
            Dhaba
          </span>
        </span>
      )}
    </span>
  );

  if (!withLink) return content;
  return (
    <Link to="/" aria-label="Chiranjeevi Dhaba — home" className="inline-flex rounded-xl">
      {content}
    </Link>
  );
}
