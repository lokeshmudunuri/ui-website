import type { OpeningHours, PublicSettings } from './types';

export const BRAND = {
  name: 'Chiranjeevi Dhaba',
  wordmark: 'CHIRANJEEVI DHABA',
  short: 'CD',
  tagline: 'Modern Indian Dhaba',
} as const;

export const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Menu', to: '/menu' },
  { label: 'Reservations', to: '/reservations' },
  { label: 'Contact', to: '/contact' },
] as const;

/** Sample opening hours — placeholder until the restaurant confirms its own. */
export const SAMPLE_OPENING_HOURS: OpeningHours = {
  '1': { closed: false, open: '11:00', close: '23:00' },
  '2': { closed: false, open: '11:00', close: '23:00' },
  '3': { closed: false, open: '11:00', close: '23:00' },
  '4': { closed: false, open: '11:00', close: '23:00' },
  '5': { closed: false, open: '11:00', close: '23:30' },
  '6': { closed: false, open: '11:00', close: '23:30' },
  '0': { closed: false, open: '11:00', close: '23:00' },
};

/** Fallback used only while settings load or if the API is unreachable. */
export const FALLBACK_SETTINGS: PublicSettings = {
  name: BRAND.name,
  tagline: BRAND.tagline,
  description:
    'Hearty Indian classics, slow-cooked and served warm — a modern dhaba experience built around generous food and genuine hospitality.',
  phone: '',
  whatsapp: '',
  email: '',
  address: { line1: '', line2: '', city: '', state: '', postalCode: '', country: 'India' },
  openingHours: SAMPLE_OPENING_HOURS,
  booking: {
    minGuests: 1,
    maxGuests: 20,
    maxAdvanceDays: 60,
    autoConfirm: false,
    slotDurationMinutes: 60,
  },
  social: {
    instagramUrl: '',
    facebookUrl: '',
    googleReviewUrl: '',
    googleMapsUrl: '',
  },
  publicMenuUrl: '',
  isDemoContent: true,
  integrations: { googleReviews: false, instagram: false, googleMaps: false },
  timezone: 'Asia/Kolkata',
};

/** Curated placeholder gallery (see docs/IMAGE_CREDITS.md). */
export const GALLERY_IMAGES = [
  { src: '/images/gallery-spread.jpg', alt: 'A spread of Indian curries, rice and chutneys served on a dark table', tall: false },
  { src: '/images/hero-feast.jpg', alt: 'Butter chicken in a copper kadai with naan bread', tall: false },
  { src: '/images/dish-naan-basket.jpg', alt: 'Basket of freshly baked naan bread', tall: true },
  { src: '/images/dish-biryani.jpg', alt: 'A plate of aromatic chicken biryani with raita', tall: false },
  { src: '/images/gallery-copper.jpg', alt: 'Warm glow of a hammered copper vessel in moody light', tall: true },
  { src: '/images/dish-paneer-tikka.jpg', alt: 'Char-grilled paneer tikka with mint chutney and salad', tall: false },
  { src: '/images/gallery-fritters.jpg', alt: 'Crisp fried fritters served with chutney', tall: false },
  { src: '/images/dish-dosa.jpg', alt: 'Golden dosa rolls served on a banana leaf', tall: false },
] as const;

export const DIETARY_FILTERS = [
  { value: 'all', label: 'All dishes' },
  { value: 'veg', label: 'Vegetarian' },
  { value: 'nonveg', label: 'Non-vegetarian' },
] as const;

export type DietaryFilter = (typeof DIETARY_FILTERS)[number]['value'];

export const RESERVATION_STATUS_META = {
  pending: { label: 'Pending confirmation', tone: 'amber' },
  confirmed: { label: 'Confirmed', tone: 'green' },
  rejected: { label: 'Rejected', tone: 'red' },
  cancelled: { label: 'Cancelled', tone: 'grey' },
  completed: { label: 'Completed', tone: 'blue' },
  no_show: { label: 'No-show', tone: 'grey' },
} as const;
