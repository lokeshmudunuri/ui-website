import { pool, type Queryable } from '../../db/pool.js';
import { env } from '../../config/env.js';
import { RESTAURANT_ID } from '../../lib/constants.js';

export interface OpeningHoursDay {
  closed: boolean;
  open: string;
  close: string;
  breakStart?: string | null;
  breakEnd?: string | null;
}

export type OpeningHours = Record<'0' | '1' | '2' | '3' | '4' | '5' | '6', OpeningHoursDay>;

export interface BookingRules {
  slotIntervalMinutes: number;
  slotDurationMinutes: number;
  seatsPerTable: number;
  tablesPerSlot: number;
  minGuests: number;
  maxGuests: number;
  maxAdvanceDays: number;
  minNoticeMinutes: number;
  autoConfirm: boolean;
}

export const DEFAULT_OPENING_HOURS: OpeningHours = {
  '0': { closed: false, open: '11:00', close: '23:00' },
  '1': { closed: false, open: '11:00', close: '23:00' },
  '2': { closed: false, open: '11:00', close: '23:00' },
  '3': { closed: false, open: '11:00', close: '23:00' },
  '4': { closed: false, open: '11:00', close: '23:00' },
  '5': { closed: false, open: '11:00', close: '23:30' },
  '6': { closed: false, open: '11:00', close: '23:30' },
};

export const DEFAULT_BOOKING_RULES: BookingRules = {
  slotIntervalMinutes: 30,
  slotDurationMinutes: 60,
  seatsPerTable: 4,
  tablesPerSlot: 10,
  minGuests: 1,
  maxGuests: 30,
  maxAdvanceDays: 60,
  minNoticeMinutes: 60,
  autoConfirm: false,
};

export interface SettingsRow {
  id: number;
  restaurant_id: string;
  name: string;
  tagline: string;
  description: string;
  phone: string;
  whatsapp: string;
  email: string;
  address_line1: string;
  address_line2: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  latitude: number | null;
  longitude: number | null;
  google_place_id: string;
  google_maps_url: string;
  google_review_url: string;
  instagram_url: string;
  facebook_url: string;
  opening_hours: Partial<OpeningHours> | null;
  booking_rules: Partial<BookingRules> | null;
  public_menu_url: string;
  is_demo_content: boolean;
  currency: string;
  timezone: string;
  hero_eyebrow: string;
  hero_title: string;
  hero_subtitle: string;
  about_story: string;
  tax_rate: number;
  service_charge_rate: number;
  online_ordering_enabled: boolean;
  qr_ordering_enabled: boolean;
  bill_request_enabled: boolean;
  updated_at: string;
}

export async function getSettingsRow(db: Queryable = pool): Promise<SettingsRow> {
  const result = await db.query<SettingsRow>(
    `select * from public.restaurant_settings where id = 1 limit 1`,
  );
  if (result.rows[0]) return result.rows[0];
  await db.query('insert into public.restaurant_settings (id) values (1) on conflict (id) do nothing');
  const created = await db.query<SettingsRow>('select * from public.restaurant_settings where id = 1');
  return created.rows[0];
}

export function normalizeOpeningHours(value: unknown): OpeningHours {
  const source = (value && typeof value === 'object' ? value : {}) as Partial<OpeningHours>;
  const result = {} as OpeningHours;
  for (const day of ['0', '1', '2', '3', '4', '5', '6'] as const) {
    const entry = source[day];
    result[day] = entry
      ? {
          closed: Boolean(entry.closed),
          open: typeof entry.open === 'string' ? entry.open : '11:00',
          close: typeof entry.close === 'string' ? entry.close : '23:00',
          ...(entry.breakStart ? { breakStart: entry.breakStart } : {}),
          ...(entry.breakEnd ? { breakEnd: entry.breakEnd } : {}),
        }
      : { ...DEFAULT_OPENING_HOURS[day] };
  }
  return result;
}

export function normalizeBookingRules(value: unknown): BookingRules {
  const source = (value && typeof value === 'object' ? value : {}) as Partial<BookingRules>;
  const num = (input: unknown, fallback: number): number =>
    typeof input === 'number' && Number.isFinite(input) ? input : fallback;
  return {
    slotIntervalMinutes: num(source.slotIntervalMinutes, DEFAULT_BOOKING_RULES.slotIntervalMinutes),
    slotDurationMinutes: num(source.slotDurationMinutes, DEFAULT_BOOKING_RULES.slotDurationMinutes),
    seatsPerTable: num(source.seatsPerTable, DEFAULT_BOOKING_RULES.seatsPerTable),
    tablesPerSlot: num(source.tablesPerSlot, DEFAULT_BOOKING_RULES.tablesPerSlot),
    minGuests: num(source.minGuests, DEFAULT_BOOKING_RULES.minGuests),
    maxGuests: num(source.maxGuests, DEFAULT_BOOKING_RULES.maxGuests),
    maxAdvanceDays: num(source.maxAdvanceDays, DEFAULT_BOOKING_RULES.maxAdvanceDays),
    minNoticeMinutes: num(source.minNoticeMinutes, DEFAULT_BOOKING_RULES.minNoticeMinutes),
    autoConfirm: Boolean(source.autoConfirm),
  };
}

export function publicSettingsFromRow(row: SettingsRow) {
  const openingHours = normalizeOpeningHours(row.opening_hours);
  const booking = normalizeBookingRules(row.booking_rules);
  const googlePlaceId = row.google_place_id || env.GOOGLE_PLACE_ID;
  return {
    name: row.name,
    tagline: row.tagline,
    description: row.description,
    phone: row.phone,
    whatsapp: row.whatsapp,
    email: row.email,
    address: {
      line1: row.address_line1,
      line2: row.address_line2,
      city: row.city,
      state: row.state,
      postalCode: row.postal_code,
      country: row.country,
    },
    openingHours,
    booking: {
      minGuests: booking.minGuests,
      maxGuests: booking.maxGuests,
      maxAdvanceDays: booking.maxAdvanceDays,
      autoConfirm: booking.autoConfirm,
      slotDurationMinutes: booking.slotDurationMinutes,
    },
    social: {
      instagramUrl: row.instagram_url || env.INSTAGRAM_PROFILE_URL,
      facebookUrl: row.facebook_url,
      googleReviewUrl: row.google_review_url || env.GOOGLE_REVIEW_URL,
      googleMapsUrl: row.google_maps_url || env.GOOGLE_MAPS_URL,
    },
    publicMenuUrl: row.public_menu_url,
    isDemoContent: row.is_demo_content,
    integrations: {
      googleReviews: Boolean(env.GOOGLE_MAPS_API_KEY && googlePlaceId),
      instagram: Boolean(env.INSTAGRAM_ACCESS_TOKEN && env.INSTAGRAM_BUSINESS_ACCOUNT_ID),
      googleMaps: Boolean(row.google_maps_url || googlePlaceId),
    },
    timezone: row.timezone || 'Asia/Kolkata',
    currency: row.currency || 'INR',
    content: {
      heroEyebrow: row.hero_eyebrow,
      heroTitle: row.hero_title,
      heroSubtitle: row.hero_subtitle,
      aboutStory: row.about_story,
    },
    features: {
      onlineOrdering: row.online_ordering_enabled,
      qrOrdering: row.qr_ordering_enabled,
      billRequest: row.bill_request_enabled,
    },
    taxRate: row.tax_rate,
    serviceChargeRate: row.service_charge_rate,
  };
}

export function adminSettingsFromRow(row: SettingsRow) {
  return {
    name: row.name,
    tagline: row.tagline,
    description: row.description,
    phone: row.phone,
    whatsapp: row.whatsapp,
    email: row.email,
    addressLine1: row.address_line1,
    addressLine2: row.address_line2,
    city: row.city,
    state: row.state,
    postalCode: row.postal_code,
    country: row.country,
    latitude: row.latitude,
    longitude: row.longitude,
    googlePlaceId: row.google_place_id,
    googleMapsUrl: row.google_maps_url,
    googleReviewUrl: row.google_review_url,
    instagramUrl: row.instagram_url,
    facebookUrl: row.facebook_url,
    openingHours: normalizeOpeningHours(row.opening_hours),
    bookingRules: normalizeBookingRules(row.booking_rules),
    publicMenuUrl: row.public_menu_url,
    heroEyebrow: row.hero_eyebrow,
    heroTitle: row.hero_title,
    heroSubtitle: row.hero_subtitle,
    aboutStory: row.about_story,
    currency: row.currency,
    timezone: row.timezone,
    taxRate: row.tax_rate,
    serviceChargeRate: row.service_charge_rate,
    onlineOrderingEnabled: row.online_ordering_enabled,
    qrOrderingEnabled: row.qr_ordering_enabled,
    billRequestEnabled: row.bill_request_enabled,
    isDemoContent: row.is_demo_content,
    updatedAt: row.updated_at,
    integrations: {
      googleMapsKeyConfigured: Boolean(env.GOOGLE_MAPS_API_KEY),
      googlePlaceIdConfigured: Boolean(row.google_place_id || env.GOOGLE_PLACE_ID),
      instagramTokenConfigured: Boolean(env.INSTAGRAM_ACCESS_TOKEN),
      instagramAccountConfigured: Boolean(env.INSTAGRAM_BUSINESS_ACCOUNT_ID),
      paymentProvider: env.PAYMENT_PROVIDER || '',
      paymentWebhookConfigured: Boolean(env.PAYMENT_WEBHOOK_SECRET),
    },
  };
}

export function defaultCountry(): string {
  return 'India';
}

export const restaurantId = RESTAURANT_ID;
