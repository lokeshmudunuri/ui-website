import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

/** Brand glyphs (lucide no longer ships brand icons). */

export function InstagramIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true" {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="3.8" />
      <circle cx="17.3" cy="6.7" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function FacebookIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true" {...props}>
      <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.6V4.4c-.3 0-1.3-.1-2.4-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21h3.1Z" />
    </svg>
  );
}

export function GoogleIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...props}>
      <path fill="#4285F4" d="M21.6 12.23c0-.68-.06-1.36-.19-2.02H12v3.83h5.4a4.6 4.6 0 0 1-2 3.02v2.5h3.23c1.89-1.74 2.97-4.3 2.97-7.33Z" />
      <path fill="#34A853" d="M12 21.75c2.7 0 4.96-.9 6.62-2.42l-3.23-2.5c-.9.6-2.05.95-3.39.95-2.6 0-4.8-1.76-5.59-4.12H3.07v2.58A9.74 9.74 0 0 0 12 21.75Z" />
      <path fill="#FBBC05" d="M6.41 13.66a5.85 5.85 0 0 1 0-3.74V7.34H3.07a9.76 9.76 0 0 0 0 8.9l3.34-2.58Z" />
      <path fill="#EA4335" d="M12 5.8c1.47 0 2.79.5 3.83 1.5l2.87-2.87C16.95 2.8 14.7 1.83 12 1.83a9.74 9.74 0 0 0-8.93 5.5l3.34 2.59C7.2 7.56 9.4 5.8 12 5.8Z" />
    </svg>
  );
}
