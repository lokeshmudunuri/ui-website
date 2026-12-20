import { APP_TIMEZONE, IST_OFFSET_MINUTES } from './constants.js';

export function todayString(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: APP_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export function isValidDateString(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

export function addDays(dateString: string, days: number): string {
  const [y, m, d] = dateString.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function diffDays(from: string, to: string): number {
  const a = Date.parse(`${from}T00:00:00Z`);
  const b = Date.parse(`${to}T00:00:00Z`);
  return Math.round((b - a) / 86_400_000);
}

/** Weekday index 0=Sunday..6=Saturday for a YYYY-MM-DD string. */
export function weekdayOf(dateString: string): number {
  const [y, m, d] = dateString.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

/** Current HH:MM in restaurant timezone. */
export function currentTimeString(): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: APP_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date());
}

/** Convert a restaurant-local date + time (IST) to a UTC Date. */
export function istDateTimeToUtc(dateString: string, timeString = '00:00'): Date {
  const [y, m, d] = dateString.split('-').map(Number);
  const [hh, mm] = timeString.split(':').map(Number);
  const utcMs = Date.UTC(y, m - 1, d, hh, mm) - IST_OFFSET_MINUTES * 60_000;
  return new Date(utcMs);
}

export function istDateToUtc(dateString: string): Date {
  return istDateTimeToUtc(dateString, '00:00');
}

export function minutesFromTime(time: string): number {
  const [hh, mm] = time.split(':').map(Number);
  return hh * 60 + mm;
}

export function timeFromMinutes(total: number): string {
  const wrapped = ((total % 1440) + 1440) % 1440;
  const hh = Math.floor(wrapped / 60);
  const mm = wrapped % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export type RangePreset = 'today' | 'yesterday' | '7d' | '30d' | 'custom';

export interface ResolvedRange {
  preset: RangePreset;
  from: string;
  to: string;
  fromTs: Date;
  toTs: Date;
}

export function resolveRange(preset: string | undefined, customFrom?: string, customTo?: string): ResolvedRange {
  const today = todayString();
  let from = today;
  let to = today;
  let p: RangePreset = 'today';
  if (preset === 'yesterday') {
    p = 'yesterday';
    from = addDays(today, -1);
    to = from;
  } else if (preset === '7d') {
    p = '7d';
    from = addDays(today, -6);
    to = today;
  } else if (preset === '30d') {
    p = '30d';
    from = addDays(today, -29);
    to = today;
  } else if (preset === 'custom' && customFrom && customTo && isValidDateString(customFrom) && isValidDateString(customTo)) {
    p = 'custom';
    from = customFrom <= customTo ? customFrom : customTo;
    to = customFrom <= customTo ? customTo : customFrom;
  }
  return {
    preset: p,
    from,
    to,
    fromTs: istDateToUtc(from),
    toTs: istDateToUtc(addDays(to, 1)),
  };
}

export function formatDateString(date: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: APP_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}
