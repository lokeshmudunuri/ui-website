import { cn } from '../../lib/format';

interface VegMarkProps {
  vegetarian: boolean;
  className?: string;
  withLabel?: boolean;
  labelClassName?: string;
}

/**
 * Indian veg / non-veg indicator: green square with a dot for vegetarian,
 * brown triangle with a dot for non-vegetarian.
 */
export function VegMark({ vegetarian, className, withLabel = false, labelClassName }: VegMarkProps) {
  const label = vegetarian ? 'Vegetarian' : 'Non-vegetarian';
  return (
    <span className={cn('inline-flex items-center gap-2', className)} title={label}>
      <span
        role="img"
        aria-label={label}
        className={cn(
          'inline-flex size-[18px] shrink-0 items-center justify-center rounded-[4px] bg-white',
          vegetarian ? 'border-[1.6px] border-forest-600' : 'border-[1.6px] border-clay-700',
        )}
      >
        {vegetarian ? (
          <span className="size-2 rounded-full bg-forest-600" />
        ) : (
          <svg viewBox="0 0 10 10" className="size-2.5 fill-clay-700" aria-hidden="true">
            <path d="M5 1.2 9.2 8.6H0.8L5 1.2Z" />
          </svg>
        )}
      </span>
      {withLabel && (
        <span className={cn('text-[11px] font-semibold tracking-[0.14em] uppercase', labelClassName)}>
          {vegetarian ? 'Veg' : 'Non-veg'}
        </span>
      )}
    </span>
  );
}
