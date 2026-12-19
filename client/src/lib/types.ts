/* Shared API types — keep in sync with server responses (server/src/modules). */

export type ReservationStatus =
  | 'pending'
  | 'confirmed'
  | 'rejected'
  | 'cancelled'
  | 'completed'
  | 'no_show';

export type DayKey = '0' | '1' | '2' | '3' | '4' | '5' | '6';

export interface OpeningHoursDay {
  closed: boolean;
  open: string; // HH:MM (24h, Asia/Kolkata)
  close: string; // HH:MM
  breakStart?: string | null;
  breakEnd?: string | null;
}

export type OpeningHours = Record<DayKey, OpeningHoursDay>;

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

/* ── Public ─────────────────────────────────────────────────────────────── */

export interface PublicBookingInfo {
  minGuests: number;
  maxGuests: number;
  maxAdvanceDays: number;
  autoConfirm: boolean;
  slotDurationMinutes: number;
}

export interface PublicSettings {
  name: string;
  tagline: string;
  description: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: {
    line1: string;
    line2: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  openingHours: OpeningHours;
  booking: PublicBookingInfo;
  social: {
    instagramUrl: string;
    facebookUrl: string;
    googleReviewUrl: string;
    googleMapsUrl: string;
  };
  publicMenuUrl: string;
  isDemoContent: boolean;
  integrations: {
    googleReviews: boolean;
    instagram: boolean;
    googleMaps: boolean;
  };
  timezone: string;
}

export interface MenuCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
}

export interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  isVegetarian: boolean;
  isAvailable: boolean;
  isFeatured: boolean;
  isSpicy: boolean;
  imageUrl: string | null;
  sortOrder: number;
}

export interface MenuCategoryWithItems extends MenuCategory {
  items: MenuItem[];
}

export interface PublicMenu {
  categories: MenuCategoryWithItems[];
  itemCount: number;
  updatedAt: string | null;
}

export interface AvailabilitySlot {
  time: string; // HH:MM
  label: string; // e.g. "7:30 PM"
  available: boolean;
  tablesLeft: number;
  reason?: string;
}

export interface AvailabilityResponse {
  date: string;
  isOpen: boolean;
  message?: string;
  slots: AvailabilitySlot[];
  rules: {
    minGuests: number;
    maxGuests: number;
    maxAdvanceDays: number;
    seatsPerTable: number;
    minNoticeMinutes: number;
  };
}

export interface Reservation {
  id: string;
  reference: string;
  guestName: string;
  phone: string;
  email: string | null;
  reservationDate: string; // YYYY-MM-DD
  timeSlot: string; // HH:MM
  guests: number;
  specialRequests: string | null;
  status: ReservationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ReservationCreated {
  reference: string;
  guestName: string;
  reservationDate: string;
  timeSlot: string;
  guests: number;
  status: ReservationStatus;
  createdAt: string;
  message: string;
}

export interface ReservationLookupResult {
  reference: string;
  guestName: string;
  reservationDate: string;
  timeSlot: string;
  guests: number;
  status: ReservationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface GoogleReview {
  authorName: string;
  authorPhotoUrl: string | null;
  rating: number;
  text: string;
  relativeTime: string;
  publishTime: string | null;
}

export interface GoogleReviewsResponse {
  configured: boolean;
  reason?: string;
  placeName?: string;
  rating?: number;
  totalRatings?: number;
  reviews?: GoogleReview[];
  mapsUrl?: string | null;
  reviewUrl?: string | null;
}

export interface InstagramMedia {
  id: string;
  caption: string;
  mediaUrl: string;
  thumbnailUrl: string | null;
  permalink: string;
  mediaType: string;
}

export interface InstagramFeedResponse {
  configured: boolean;
  profileUrl: string | null;
  media: InstagramMedia[];
}

/* ── Admin ──────────────────────────────────────────────────────────────── */

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  role: string;
  lastLoginAt: string | null;
}

export interface AdminStats {
  totalReservations: number;
  pending: number;
  confirmed: number;
  rejected: number;
  cancelled: number;
  completed: number;
  noShow: number;
  todayReservations: number;
  upcomingReservations: number;
  guestsToday: number;
  totalMenuItems: number;
  unavailableMenuItems: number;
  totalCategories: number;
  featuredItems: number;
}

export interface AdminReservation extends Reservation {
  adminNotes: string | null;
  source: string;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface AdminCategory extends MenuCategory {
  itemCount: number;
}

export interface AdminMenuItem extends MenuItem {
  categoryName: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminSettings {
  name: string;
  tagline: string;
  description: string;
  phone: string;
  whatsapp: string;
  email: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  latitude: number | null;
  longitude: number | null;
  googlePlaceId: string;
  googleMapsUrl: string;
  googleReviewUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  openingHours: OpeningHours;
  bookingRules: BookingRules;
  publicMenuUrl: string;
  isDemoContent: boolean;
  updatedAt: string;
  integrations: {
    googleMapsKeyConfigured: boolean;
    googlePlaceIdConfigured: boolean;
    instagramTokenConfigured: boolean;
    instagramAccountConfigured: boolean;
  };
}

export interface QrInfo {
  menuUrl: string;
  isLocalhost: boolean;
  source: 'setting' | 'env' | 'request';
}
