import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, CalendarDays, Menu as MenuIcon, Phone, X } from 'lucide-react';
import { NAV_LINKS } from '../../lib/constants';
import { cn, formatTime, telHref, todayInIndia, weekdayOf } from '../../lib/format';
import { useSettings } from '../../context/SettingsContext';
import { Button } from '../ui/Button';
import { Logo } from './Logo';

const MOBILE_MENU_ID = 'mobile-navigation';

export function Header() {
  const { pathname } = useLocation();
  const { settings } = useSettings();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();

  const isHome = pathname === '/';
  const transparent = isHome && !scrolled && !open;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the mobile drawer on navigation.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Lock page scroll + close on Escape while the drawer is open.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const today = settings.openingHours[weekdayOf(todayInIndia())];
  const phone = settings.phone.trim();

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
          transparent
            ? 'bg-transparent text-cream-50'
            : 'border-b border-cream-200/80 bg-cream-50/92 text-espresso-900 shadow-[0_10px_40px_-28px_rgba(46,24,12,0.45)] backdrop-blur-xl',
        )}
      >
        <div className="container-x flex h-[72px] items-center justify-between gap-4 sm:h-[80px]">
          <Logo tone={transparent ? 'light' : 'dark'} />

          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'relative rounded-full px-4 py-2 text-[14px] font-medium tracking-wide transition-colors duration-300',
                    transparent
                      ? isActive
                        ? 'text-white'
                        : 'text-cream-100/80 hover:text-white'
                      : isActive
                        ? 'text-clay-600'
                        : 'text-espresso-800/80 hover:text-espresso-900',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {link.label}
                    <span
                      className={cn(
                        'absolute -bottom-0.5 left-1/2 size-1 -translate-x-1/2 rotate-45 transition-all duration-300',
                        isActive ? 'scale-100 opacity-100' : 'scale-0 opacity-0',
                        transparent ? 'bg-saffron-400' : 'bg-clay-500',
                      )}
                      aria-hidden="true"
                    />
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            {phone && (
              <a
                href={telHref(phone)}
                className={cn(
                  'hidden items-center gap-2 rounded-full px-3 py-2 text-[13px] font-semibold tracking-wide transition-colors xl:inline-flex',
                  transparent ? 'text-cream-100 hover:text-white' : 'text-espresso-800 hover:text-clay-600',
                )}
              >
                <Phone className="size-4" aria-hidden="true" />
                {phone}
              </a>
            )}
            <Button
              to="/reservations"
              size="sm"
              variant={transparent ? 'light' : 'primary'}
              className="hidden sm:inline-flex"
              leftIcon={<CalendarDays className="size-4" />}
            >
              Book a Table
            </Button>
            <Button to="/reservations" size="sm" variant={transparent ? 'light' : 'primary'} className="sm:hidden">
              Reserve
            </Button>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className={cn(
                'inline-flex size-11 items-center justify-center rounded-full border transition-colors lg:hidden',
                transparent
                  ? 'border-cream-50/35 text-cream-50 hover:bg-cream-50/10'
                  : 'border-espresso-900/15 text-espresso-900 hover:bg-espresso-900/5',
              )}
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls={MOBILE_MENU_ID}
            >
              <MenuIcon className="size-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id={MOBILE_MENU_ID}
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            className="fixed inset-0 z-[80] flex flex-col overflow-y-auto bg-espresso-950 text-cream-50 lg:hidden"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="stripes pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
            <div className="container-x relative flex h-[72px] shrink-0 items-center justify-between">
              <Logo tone="light" />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex size-11 items-center justify-center rounded-full border border-cream-50/20 text-cream-50 transition hover:bg-cream-50/10"
                aria-label="Close menu"
                autoFocus
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile" className="container-x relative flex flex-1 flex-col justify-center py-8">
              <ul className="divide-y divide-cream-50/10">
                {NAV_LINKS.map((link, index) => (
                  <motion.li
                    key={link.to}
                    initial={reduce ? false : { opacity: 0, x: -18 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.06 + index * 0.055, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <NavLink
                      to={link.to}
                      end={link.to === '/'}
                      className={({ isActive }) =>
                        cn(
                          'flex items-baseline justify-between gap-4 py-4 font-display text-[clamp(2rem,9vw,2.9rem)] leading-none tracking-[-0.02em] transition-colors',
                          isActive ? 'text-saffron-400' : 'text-cream-50 hover:text-saffron-400',
                        )
                      }
                    >
                      <span>{link.label}</span>
                      <span className="font-sans text-[11px] font-semibold tracking-[0.25em] text-cream-50/35">
                        0{index + 1}
                      </span>
                    </NavLink>
                  </motion.li>
                ))}
              </ul>
            </nav>

            <div className="container-x relative border-t border-cream-50/10 py-6">
              <Button to="/reservations" variant="primary" size="lg" className="w-full" rightIcon={<ArrowUpRight className="size-4" />}>
                Reserve a Table
              </Button>
              <div className="mt-5 flex flex-col gap-1.5 text-[13px] text-cream-200/70">
                <span>
                  {today?.closed
                    ? 'Closed today'
                    : today
                      ? `Open today · ${formatTime(today.open)} – ${formatTime(today.close)}`
                      : 'Hours pending confirmation'}
                </span>
                {phone ? (
                  <a href={telHref(phone)} className="font-semibold text-cream-50">
                    {phone}
                  </a>
                ) : (
                  <span>Phone number coming soon</span>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
