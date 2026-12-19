import type { DayKey, OpeningHours } from './types';

export function cn(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(' ');
}

export function formatPrice(value: number): string {
  return `₹${new Intl.NumberFormat('en-IN', { maximumFractionDigits: value % 1 === 0 ? 0 : 2 }).format(value)}`;
}

export function formatTime(time: string): string {
  const [hStr, mStr] = time.split(':');
  const h = Number(hStr);
  const m = Number(mStr ?? '0');
  if (Number.isNaN(h)) return time;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

/** Date → YYYY-MM-DD in a given IANA timezone (default Asia/Kolkata). */
export function toDateString(date: Date, timeZone = 'Asia/Kolkata'): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

export function todayInIndia(): string {
  return toDateString(new Date(), 'Asia/Kolkata');
}

export function addDays(dateString: string, days: number): string {
  const [y, m, d] = dateString.split('-').map(Number);
  const date = new Date(Date.UTC(y, (m ?? 1) - 1, d ?? 1));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function formatDateLong(dateString: string): string {
  const [y, m, d] = dateString.split('-').map(Number);
  if (!y || !m || !d) return dateString;
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

export function formatDateShort(dateString: string): string {
  const [y, m, d] = dateString.split('-').map(Number);
  if (!y || !m || !d) return dateString;
  return new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', timeZone: 'UTC' }).format(
    new Date(Date.UTC(y, m - 1, d)),
  );
}

const DAY_ORDER: DayKey[] = ['1', '2', '3', '4', '5', '6', '0'];
export const DAY_NAMES: Record<DayKey, string> = {
  '0': 'Sunday',
  '1': 'Monday',
  '2': 'Tuesday',
  '3': 'Wednesday',
  '4': 'Thursday',
  '5': 'Friday',
  '6': 'Saturday',
};

/** "Monday – Sunday" style compact summary of opening hours. */
export function summariseHours(hours: OpeningHours): string {
  const closedDays = DAY_ORDER.filter((day) => hours[day]?.closed).map((day) => DAY_NAMES[day]);
  const openDays = DAY_ORDER.filter((day) => hours[day] && !hours[day].closed);
  if (openDays.length === 0) return 'Opening hours to be confirmed';
  if (closedDays.length === 0) {
    const first = hours[openDays[0]];
    return `Open daily · ${formatTime(first.open)} – ${formatTime(first.close)}`;
  }
  const first = hours[openDays[0]];
  return `${formatTime(first.open)} – ${formatTime(first.close)} · Closed on ${closedDays.join(', ')}`;
}

/** Which weekday (0-6) a YYYY-MM-DD falls on (UTC-safe). */
export function weekdayOf(dateString: string): DayKey {
  const [y, m, d] = dateString.split('-').map(Number);
  const day = new Date(Date.UTC(y, (m ?? 1) - 1, d ?? 1)).getUTCDay();
  return String(day) as DayKey;
}

export function joinAddress(parts: Array<string | null | undefined>): string {
  return parts.filter((part) => part && part.trim().length > 0).join(', ');
}

/** Build a tel: link from a human formatted phone string. */
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`;
}

export function whatsappHref(phone: string, text?: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  const base = `https://wa.me/${digits}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function titleCase(value: string): string {
  return value
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}
