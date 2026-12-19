import type { ReactNode } from 'react';
import { cn } from '../../lib/format';

interface PageHeroProps {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  image?: string;
  imageAlt?: string;
  children?: ReactNode;
  align?: 'left' | 'center';
  tone?: 'espresso' | 'forest';
}

/** Dark editorial banner used at the top of every inner page. Clears the fixed header. */
export function PageHero({
  eyebrow,
  title,
  description,
  image,
  imageAlt = '',
  children,
  align = 'left',
  tone = 'espresso',
}: PageHeroProps) {
  const centered = align === 'center';
  return (
    <section
      className={cn(
        'relative isolate overflow-hidden text-cream-50',
        tone === 'espresso' ? 'bg-espresso-950' : 'bg-forest-900',
      )}
    >
      {image && (
        <img
          src={image}
          alt={imageAlt}
          className="absolute inset-0 -z-20 size-full object-cover object-center opacity-45"
          loading="eager"
        />
      )}
      <div
        className={cn(
          'absolute inset-0 -z-10',
          tone === 'espresso'
            ? 'bg-gradient-to-r from-espresso-950 via-espresso-950/88 to-espresso-950/45'
            : 'bg-gradient-to-r from-forest-900 via-forest-900/90 to-forest-800/50',
        )}
        aria-hidden="true"
      />
      <div className="stripes absolute inset-0 -z-10 opacity-60" aria-hidden="true" />
      <div
        className="absolute -top-24 right-[-10%] -z-10 size-[460px] rounded-full bg-clay-600/25 blur-[120px]"
        aria-hidden="true"
      />

      <div className="container-x relative pt-36 pb-16 sm:pt-44 sm:pb-20 lg:pt-48 lg:pb-24">
        <div className={cn('max-w-3xl', centered && 'mx-auto text-center')}>
          <p className={cn('eyebrow-light', centered && 'justify-center')}>
            <span className="h-px w-6 bg-saffron-400/70" aria-hidden="true" />
            {eyebrow}
          </p>
          <h1 className="mt-5 font-display text-[clamp(2.5rem,6.5vw,4.75rem)] leading-[1.02] font-medium tracking-[-0.025em] text-cream-50">
            {title}
          </h1>
          {description && (
            <p className={cn('mt-6 max-w-2xl text-[17px] leading-relaxed text-cream-100/75', centered && 'mx-auto')}>
              {description}
            </p>
          )}
          {children && <div className={cn('mt-8 flex flex-wrap items-center gap-3', centered && 'justify-center')}>{children}</div>}
        </div>
      </div>
    </section>
  );
}
