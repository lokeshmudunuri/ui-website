import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Clock, ExternalLink, Mail, MapPin, Phone, Star } from 'lucide-react';
import { FacebookIcon, InstagramIcon } from '../ui/BrandIcons';
import { NAV_LINKS } from '../../lib/constants';
import {
  DAY_NAMES,
  cn,
  formatTime,
  joinAddress,
  summariseHours,
  telHref,
  todayInIndia,
  weekdayOf,
} from '../../lib/format';
import { PEXELS_CREDIT, PHOTO_CREDITS } from '../../lib/credits';
import { useSettings } from '../../context/SettingsContext';
import type { DayKey } from '../../lib/types';
import { Logo } from './Logo';
import { Modal } from '../ui/Modal';

const DAY_ORDER: DayKey[] = ['1', '2', '3', '4', '5', '6', '0'];

export function Footer() {
  const { settings } = useSettings();
  const [creditsOpen, setCreditsOpen] = useState(false);
  const year = new Date().getFullYear();
  const addressLines = [
    joinAddress([settings.address.line1, settings.address.line2]),
    joinAddress([settings.address.city, settings.address.state, settings.address.postalCode]),
    settings.address.country,
  ].filter((line) => line.length > 0);
  const todayKey = weekdayOf(todayInIndia());
  const socials = [
    settings.social.instagramUrl && {
      label: 'Instagram',
      href: settings.social.instagramUrl,
      icon: InstagramIcon,
    },
    settings.social.facebookUrl && {
      label: 'Facebook',
      href: settings.social.facebookUrl,
      icon: FacebookIcon,
    },
    settings.social.googleReviewUrl && {
      label: 'Google Reviews',
      href: settings.social.googleReviewUrl,
      icon: Star,
    },
  ].filter(Boolean) as Array<{ label: string; href: string; icon: typeof InstagramIcon }>;

  return (
    <footer className="relative overflow-hidden rounded-t-[2.25rem] bg-espresso-950 text-cream-100">
      <div className="stripes pointer-events-none absolute inset-0" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -top-40 -right-24 size-[420px] rounded-full bg-clay-600/20 blur-[110px]"
        aria-hidden="true"
      />

      <div className="container-x relative pt-16 pb-8 sm:pt-20">
        <div className="grid gap-12 lg:grid-cols-[1.5fr_0.8fr_1.1fr_1.1fr] lg:gap-10">
          {/* Brand */}
          <div>
            <Logo tone="light" />
            <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-cream-100/65">
              {settings.description ||
                'Hearty Indian classics, slow-cooked and served warm — a modern dhaba experience built around generous food and genuine hospitality.'}
            </p>
            {socials.length > 0 && (
              <div className="mt-6 flex items-center gap-2.5">
                {socials.map(({ label, href, icon: Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="inline-flex size-10 items-center justify-center rounded-full border border-cream-50/15 text-cream-100/80 transition hover:border-saffron-400 hover:bg-saffron-400 hover:text-espresso-950"
                  >
                    <Icon className="size-[18px]" aria-hidden="true" />
                  </a>
                ))}
              </div>
            )}
            {settings.isDemoContent && (
              <p className="mt-6 inline-flex items-start gap-2 rounded-xl border border-saffron-400/25 bg-saffron-400/8 px-3.5 py-2.5 text-[12px] leading-relaxed text-cream-100/70">
                <span className="mt-0.5 inline-block size-1.5 shrink-0 rounded-full bg-saffron-400" aria-hidden="true" />
                Menu, hours, contact details and photographs shown are sample placeholders pending
                confirmation from the restaurant.
              </p>
            )}
          </div>

          {/* Explore */}
          <nav aria-label="Footer">
            <h3 className="font-sans text-[11px] font-semibold tracking-[0.26em] text-saffron-400 uppercase">Explore</h3>
            <ul className="mt-5 space-y-3">
              {NAV_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="group inline-flex items-center gap-1.5 text-[15px] text-cream-100/75 transition-colors hover:text-cream-50"
                  >
                    {link.label}
                    <ArrowUpRight
                      className="size-3.5 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div>
            <h3 className="font-sans text-[11px] font-semibold tracking-[0.26em] text-saffron-400 uppercase">Find us</h3>
            <ul className="mt-5 space-y-4 text-[15px] text-cream-100/75">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 size-[18px] shrink-0 text-saffron-400" aria-hidden="true" />
                {addressLines.length > 0 ? (
                  <span>
                    {addressLines.map((line, index) => (
                      <span key={line} className="block">
                        {line}
                        {index === addressLines.length - 1 ? '' : null}
                      </span>
                    ))}
                  </span>
                ) : (
                  <span className="text-cream-100/50">Address to be confirmed</span>
                )}
              </li>
              <li className="flex gap-3">
                <Phone className="mt-0.5 size-[18px] shrink-0 text-saffron-400" aria-hidden="true" />
                {settings.phone ? (
                  <a href={telHref(settings.phone)} className="transition-colors hover:text-cream-50">
                    {settings.phone}
                  </a>
                ) : (
                  <span className="text-cream-100/50">Phone number to be confirmed</span>
                )}
              </li>
              <li className="flex gap-3">
                <Mail className="mt-0.5 size-[18px] shrink-0 text-saffron-400" aria-hidden="true" />
                {settings.email ? (
                  <a href={`mailto:${settings.email}`} className="break-all transition-colors hover:text-cream-50">
                    {settings.email}
                  </a>
                ) : (
                  <span className="text-cream-100/50">Email to be confirmed</span>
                )}
              </li>
            </ul>
          </div>

          {/* Hours */}
          <div>
            <h3 className="font-sans text-[11px] font-semibold tracking-[0.26em] text-saffron-400 uppercase">Hours</h3>
            <p className="mt-5 flex items-center gap-2 text-[13px] text-cream-100/55">
              <Clock className="size-4 text-saffron-400" aria-hidden="true" />
              {summariseHours(settings.openingHours)}
            </p>
            <ul className="mt-4 space-y-1.5 text-[13.5px]">
              {DAY_ORDER.map((day) => {
                const slot = settings.openingHours[day];
                const isToday = day === todayKey;
                return (
                  <li
                    key={day}
                    className={cn(
                      'flex items-center justify-between gap-4 rounded-lg px-2.5 py-1.5',
                      isToday ? 'bg-cream-50/8 font-semibold text-cream-50' : 'text-cream-100/60',
                    )}
                  >
                    <span>
                      {DAY_NAMES[day]}
                      {isToday && <span className="ml-2 text-[10px] tracking-[0.18em] text-saffron-400 uppercase">Today</span>}
                    </span>
                    <span className="tabular-nums">
                      {!slot || slot.closed ? 'Closed' : `${formatTime(slot.open)} – ${formatTime(slot.close)}`}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-cream-50/10 pt-6 text-[12.5px] text-cream-100/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {settings.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <button
              type="button"
              onClick={() => setCreditsOpen(true)}
              className="underline decoration-cream-50/20 underline-offset-4 transition-colors hover:text-cream-100"
            >
              Photo credits
            </button>
            <Link to="/menu" className="transition-colors hover:text-cream-100">
              Digital menu
            </Link>
            <Link to="/admin" className="inline-flex items-center gap-1 transition-colors hover:text-cream-100">
              Staff login
              <ExternalLink className="size-3" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      <Modal
        open={creditsOpen}
        onClose={() => setCreditsOpen(false)}
        title="Photography credits"
        description="Placeholder images used while the restaurant's own photography is awaited."
        size="md"
      >
        <p className="text-sm leading-relaxed text-ink-600">
          These images are illustrative placeholders and do not show Chiranjeevi Dhaba's actual dishes or
          premises. Attribution is provided for Creative Commons licensed photographs.
        </p>
        <ul className="mt-4 divide-y divide-cream-200 text-sm">
          {PHOTO_CREDITS.map((credit) => (
            <li key={credit.file} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="font-medium text-espresso-900">{credit.title}</span>
              <span className="text-[13px] text-ink-500">
                {credit.author} · {credit.provider} ·{' '}
                <a
                  href={credit.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-clay-600 underline underline-offset-2 hover:text-clay-700"
                >
                  {credit.license}
                </a>
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[13px] text-ink-500">{PEXELS_CREDIT}</p>
      </Modal>
    </footer>
  );
}
