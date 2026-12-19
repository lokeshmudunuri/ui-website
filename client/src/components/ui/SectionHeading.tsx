import type { ReactNode } from 'react';
import { cn } from '../../lib/format';
import { Reveal } from './Reveal';

interface SectionHeadingProps {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: 'left' | 'center';
  tone?: 'dark' | 'light';
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  tone = 'dark',
  className,
}: SectionHeadingProps) {
  const isLight = tone === 'light';
  return (
    <Reveal
      className={cn(
        'max-w-2xl',
        align === 'center' && 'mx-auto text-center',
        className,
      )}
    >
      {eyebrow && (
        <p className={cn(isLight ? 'eyebrow-light' : 'eyebrow', align === 'center' && 'justify-center')}>
          <span className={cn('h-px w-6', isLight ? 'bg-saffron-400/70' : 'bg-clay-500/60')} aria-hidden="true" />
          {eyebrow}
        </p>
      )}
      <h2
        className={cn(
          'mt-4 text-[clamp(2rem,4.2vw,3.35rem)] leading-[1.06] font-medium tracking-[-0.02em]',
          isLight ? 'text-cream-50' : 'text-espresso-900',
        )}
      >
        {title}
      </h2>
      {description && (
        <p className={cn('mt-5 text-[16px] leading-relaxed sm:text-[17px]', isLight ? 'text-cream-200/80' : 'text-ink-600')}>
          {description}
        </p>
      )}
    </Reveal>
  );
}

/** Small ornamental divider — a diamond flanked by hairlines. */
export function Ornament({ tone = 'dark', className }: { tone?: 'dark' | 'light'; className?: string }) {
  const line = tone === 'light' ? 'bg-cream-50/25' : 'bg-espresso-900/15';
  return (
    <span className={cn('inline-flex items-center gap-3', className)} aria-hidden="true">
      <span className={cn('h-px w-10', line)} />
      <span className={cn('size-1.5 rotate-45', tone === 'light' ? 'bg-saffron-400' : 'bg-clay-500')} />
      <span className={cn('h-px w-10', line)} />
    </span>
  );
}
