# Requirements — Chiranjeevi Dhaba

Source: customer brief (Phase 1–8) + `chiranjeevi-dhaba-codex-starter` planning pack.
Status legend: `[x]` implemented & verified · `[~]` partial / placeholder · `[ ]` pending.
Authoritative live status lives in `PROJECT_STATUS.md`.

## 1. Brand & design

- [ ] Premium Modern Indian Dhaba identity: dark warm brown, terracotta orange, warm
      beige, forest green, premium typography.
- [ ] Beautiful Indian food photography (placeholder imagery clearly documented until
      owner supplies authentic photos).
- [ ] Elegant layouts, subtle animations, smooth transitions, mobile-first responsive.
- [ ] No generic template look; no fake awards, ratings, testimonials or history.

## 2. Customer website

### Home (`/`)
- [ ] Premium hero section with primary actions (Book a Table, Explore Menu).
- [ ] Restaurant introduction + story teaser.
- [ ] Featured dishes (from menu API, not hard-coded).
- [ ] Why choose us (factual/value-prop based, no invented history).
- [ ] Food gallery with lightbox.
- [ ] Google reviews section (real data or honest placeholder).
- [ ] Instagram preview (real feed or honest placeholder + gallery).
- [ ] Table booking call-to-action.
- [ ] Footer with hours/contact/social/links.

### About (`/about`)
- [ ] Restaurant story (clearly labelled placeholder copy until owner confirms).
- [ ] Food philosophy.
- [ ] Restaurant atmosphere.
- [ ] Hospitality & experience.

### Menu (`/menu`)
- [ ] Categories, images, dish names, descriptions, prices.
- [ ] Vegetarian / non-vegetarian indicators.
- [ ] Availability status (unavailable items shown as such).
- [ ] Search + category filter + dietary filter.
- [ ] Mobile-first QR-friendly layout, fast load, deep-linkable category.

### Reservations (`/reservations`)
- [ ] Fields: name, phone, email (optional), date, time, guests, special requests.
- [ ] Server-side availability validation, no conflicting/over-capacity bookings.
- [ ] Booking reference number + honest status (`Pending` until admin confirms).
- [ ] Status lookup by reference + phone.
- [ ] Admin can manage reservations.

### Contact (`/contact`)
- [ ] Address, phone, Google Maps (only when verified info configured), opening hours,
      directions, contact info.

## 3. Table booking system
- [ ] Real DB persistence (no simulated success).
- [ ] Date/time selection driven by opening hours & capacity from settings.
- [ ] Prevent conflicting reservations (transaction + advisory lock + capacity check).
- [ ] Booking reference; statuses Pending, Confirmed, Rejected, Cancelled (+ Completed,
      No-show for admin housekeeping).
- [ ] Confirmation displayed to customer and retrievable by reference + phone.

## 4. QR digital menu
- [ ] Dedicated mobile-first `/menu`.
- [ ] QR code linking to permanent menu URL; downloadable (PNG/SVG) and printable.
- [ ] Admin can change menu without changing QR (destination is stable `/menu`).
- [ ] Warning when QR destination is localhost.

## 5. Google reviews
- [ ] Official Google Places API via backend; API key never exposed.
- [ ] Rating, available reviews, review cards, Maps link, "Leave a review" button.
- [ ] Without credentials: clearly marked integration placeholder; never fake data.

## 6. Instagram
- [ ] Official profile link + button + attractive gallery.
- [ ] Optional authorised Graph API feed behind backend.
- [ ] Placeholders if URL/credentials unavailable; no scraping, no invented posts.

## 7. Admin dashboard (`/admin`)
- [ ] Secure auth (login/logout/change password), protected routes + API.
- [ ] Overview stats: total, pending, confirmed reservations (+ today's, cancelled).
- [ ] Reservation management: list, filter (status/date/search), detail, status update.
- [ ] Menu: categories + items add/edit/delete, price, availability, featured, images.
- [ ] Restaurant settings: info, social links, hours, booking rules, menu URL.
- [ ] QR code page: preview, download, print.
- [ ] View reservation details.

## 8. Quality
- [ ] Reusable components, typed API, error handling, loading/empty/error states.
- [ ] Accessible UI, keyboard support, focus styles, alt text.
- [ ] No hardcoded secrets, no dead buttons, no broken links.
- [ ] Automated tests: API integration (real DB), build, typecheck, browser smoke.

## 9. Non-functional
- Production build served from Express (single origin) or separately deployable.
- Env validated on boot; `.env.example` documents every variable.
- Seed admin bootstrap via env; no default production password.

## 10. Out of scope (documented future work)
- Online payments, order/delivery, email/SMS/WhatsApp notifications, POS integration,
  multi-branch, customer accounts, table-level floor plan.
