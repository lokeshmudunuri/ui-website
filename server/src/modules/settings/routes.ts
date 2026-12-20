import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../../db/pool.js';
import { asyncHandler } from '../../lib/http.js';
import { validate } from '../../middleware/validate.js';
import { requireAuth, requirePermission } from '../../middleware/auth.js';
import { actorFromAdmin, writeAudit } from '../../lib/audit.js';
import {
  adminSettingsFromRow,
  getSettingsRow,
  publicSettingsFromRow,
} from './service.js';

const timeSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use HH:MM (24-hour)');
const daySchema = z.object({
  closed: z.boolean(),
  open: timeSchema,
  close: timeSchema,
  breakStart: timeSchema.nullable().optional(),
  breakEnd: timeSchema.nullable().optional(),
});
const openingHoursSchema = z.object({
  '0': daySchema,
  '1': daySchema,
  '2': daySchema,
  '3': daySchema,
  '4': daySchema,
  '5': daySchema,
  '6': daySchema,
});
const bookingRulesSchema = z.object({
  slotIntervalMinutes: z.number().int().min(5).max(120),
  slotDurationMinutes: z.number().int().min(15).max(240),
  seatsPerTable: z.number().int().min(1).max(50),
  tablesPerSlot: z.number().int().min(1).max(500),
  minGuests: z.number().int().min(1).max(100),
  maxGuests: z.number().int().min(1).max(500),
  maxAdvanceDays: z.number().int().min(1).max(365),
  minNoticeMinutes: z.number().int().min(0).max(1440),
  autoConfirm: z.boolean(),
});

const updateSettingsSchema = z.object({
  name: z.string().trim().min(1).max(120),
  tagline: z.string().trim().max(240),
  description: z.string().trim().max(2000),
  phone: z.string().trim().max(30),
  whatsapp: z.string().trim().max(30),
  email: z.union([z.string().trim().email(), z.literal('')]),
  addressLine1: z.string().trim().max(160),
  addressLine2: z.string().trim().max(160),
  city: z.string().trim().max(80),
  state: z.string().trim().max(80),
  postalCode: z.string().trim().max(20),
  country: z.string().trim().max(80),
  latitude: z.number().min(-90).max(90).nullable(),
  longitude: z.number().min(-180).max(180).nullable(),
  googlePlaceId: z.string().trim().max(200),
  googleMapsUrl: z.string().trim().max(500),
  googleReviewUrl: z.string().trim().max(500),
  instagramUrl: z.string().trim().max(500),
  facebookUrl: z.string().trim().max(500),
  openingHours: openingHoursSchema,
  bookingRules: bookingRulesSchema,
  publicMenuUrl: z.string().trim().max(500),
  heroEyebrow: z.string().trim().max(120),
  heroTitle: z.string().trim().max(160),
  heroSubtitle: z.string().trim().max(500),
  aboutStory: z.string().trim().max(5000),
  currency: z.string().trim().length(3).toUpperCase(),
  timezone: z.string().trim().min(1).max(80),
  taxRate: z.number().min(0).max(100),
  serviceChargeRate: z.number().min(0).max(100),
  onlineOrderingEnabled: z.boolean(),
  qrOrderingEnabled: z.boolean(),
  billRequestEnabled: z.boolean(),
  isDemoContent: z.boolean(),
});

export const publicSettingsRouter = Router();

publicSettingsRouter.get(
  '/public',
  asyncHandler(async (_req, res) => {
    const row = await getSettingsRow();
    res.json({ data: publicSettingsFromRow(row) });
  }),
);

export const adminSettingsRouter = Router();
adminSettingsRouter.use(requireAuth, requirePermission('settings.read'));

adminSettingsRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const row = await getSettingsRow();
    res.json({ data: adminSettingsFromRow(row) });
  }),
);

adminSettingsRouter.put(
  '/',
  requirePermission('settings.write'),
  validate({ body: updateSettingsSchema }),
  asyncHandler(async (req, res) => {
    const body = req.body as z.infer<typeof updateSettingsSchema>;
    const result = await pool.query(
      `update public.restaurant_settings set
         name = $1, tagline = $2, description = $3, phone = $4, whatsapp = $5, email = $6,
         address_line1 = $7, address_line2 = $8, city = $9, state = $10, postal_code = $11,
         country = $12, latitude = $13, longitude = $14, google_place_id = $15,
         google_maps_url = $16, google_review_url = $17, instagram_url = $18, facebook_url = $19,
         opening_hours = $20::jsonb, booking_rules = $21::jsonb, public_menu_url = $22,
         hero_eyebrow = $23, hero_title = $24, hero_subtitle = $25, about_story = $26,
         currency = $27, timezone = $28, tax_rate = $29, service_charge_rate = $30,
         online_ordering_enabled = $31, qr_ordering_enabled = $32, bill_request_enabled = $33,
         is_demo_content = $34, updated_at = now()
       where id = 1
       returning *`,
      [
        body.name, body.tagline, body.description, body.phone, body.whatsapp, body.email,
        body.addressLine1, body.addressLine2, body.city, body.state, body.postalCode,
        body.country, body.latitude, body.longitude, body.googlePlaceId,
        body.googleMapsUrl, body.googleReviewUrl, body.instagramUrl, body.facebookUrl,
        JSON.stringify(body.openingHours), JSON.stringify(body.bookingRules), body.publicMenuUrl,
        body.heroEyebrow, body.heroTitle, body.heroSubtitle, body.aboutStory,
        body.currency, body.timezone, body.taxRate, body.serviceChargeRate,
        body.onlineOrderingEnabled, body.qrOrderingEnabled, body.billRequestEnabled,
        body.isDemoContent,
      ],
    );
    await writeAudit(actorFromAdmin(req.admin), 'settings.updated', 'restaurant_settings', '1', {}, { ip: req.ip });
    res.json({ data: adminSettingsFromRow(result.rows[0]) });
  }),
);
