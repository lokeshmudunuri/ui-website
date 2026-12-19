import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LoaderCircle } from 'lucide-react';
import { cn } from '../../lib/format';

export type ButtonVariant = 'primary' | 'dark' | 'outline' | 'outline-light' | 'ghost' | 'light';
export type ButtonSize = 'sm' | 'md' | 'lg';

const base =
  'group/btn relative inline-flex select-none items-center justify-center gap-2 rounded-full font-sans font-semibold tracking-wide transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay-500 disabled:cursor-not-allowed disabled:opacity-55 active:translate-y-px';

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-clay-600 text-cream-50 shadow-[0_14px_30px_-14px_rgba(180,71,31,0.75)] hover:bg-clay-700 hover:shadow-[0_18px_36px_-14px_rgba(180,71,31,0.8)]',
  dark: 'bg-espresso-900 text-cream-50 hover:bg-espresso-800 shadow-[0_14px_30px_-16px_rgba(32,19,12,0.7)]',
  outline:
    'border border-espresso-900/25 bg-transparent text-espresso-900 hover:border-espresso-900 hover:bg-espresso-900 hover:text-cream-50',
  'outline-light':
    'border border-cream-50/45 bg-white/5 text-cream-50 backdrop-blur-sm hover:border-cream-50 hover:bg-cream-50 hover:text-espresso-900',
  ghost: 'text-espresso-900 hover:bg-espresso-900/6',
  light: 'bg-cream-50 text-espresso-900 hover:bg-white shadow-[0_14px_30px_-16px_rgba(0,0,0,0.5)]',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'min-h-9 px-4 text-[13px]',
  md: 'min-h-11 px-5 text-sm',
  lg: 'min-h-[52px] px-6 text-[15px] sm:px-7',
};

interface CommonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  className?: string;
  children?: ReactNode;
}

type ButtonAsButton = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'> & { to?: undefined; href?: undefined };
type ButtonAsLink = CommonProps & { to: string; href?: undefined; onClick?: () => void };
type ButtonAsAnchor = CommonProps & { href: string; to?: undefined; external?: boolean };

export type ButtonProps = ButtonAsButton | ButtonAsLink | ButtonAsAnchor;

export function Button(props: ButtonProps) {
  const { variant = 'primary', size = 'md', loading = false, leftIcon, rightIcon, className, children } = props;
  const classes = cn(base, variants[variant], sizes[size], className);

  const content = (
    <>
      {loading ? (
        <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
      ) : (
        leftIcon && <span className="inline-flex shrink-0" aria-hidden="true">{leftIcon}</span>
      )}
      <span>{children}</span>
      {!loading && rightIcon ? (
        <span
          className="inline-flex shrink-0 transition-transform duration-300 group-hover/btn:translate-x-0.5"
          aria-hidden="true"
        >
          {rightIcon}
        </span>
      ) : null}
    </>
  );

  if ('to' in props && typeof props.to === 'string') {
    const { to, onClick } = props;
    return (
      <Link to={to} onClick={onClick} className={classes}>
        {content}
      </Link>
    );
  }

  if ('href' in props && typeof props.href === 'string') {
    const { href, external } = props;
    return (
      <a
        href={href}
        className={classes}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {content}
      </a>
    );
  }

  const { type, disabled, onClick, name, value, form, 'aria-label': ariaLabel } = props;
  return (
    <button
      type={type ?? 'button'}
      className={classes}
      disabled={disabled || loading}
      onClick={onClick}
      name={name}
      value={value}
      form={form}
      aria-label={ariaLabel}
      aria-busy={loading || undefined}
    >
      {content}
    </button>
  );
}
