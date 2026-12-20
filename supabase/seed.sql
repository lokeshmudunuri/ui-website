-- =============================================================================
-- Chiranjeevi Dhaba — sample/demo seed data (clearly labelled as demo content)
-- Idempotent: safe to run repeatedly.
-- =============================================================================

update public.restaurant_settings
set
  name = 'Chiranjeevi Dhaba',
  tagline = 'Modern Indian Dhaba',
  description = 'Hearty Indian classics, slow-cooked and served warm — a modern dhaba experience built around generous food and genuine hospitality.',
  hero_eyebrow = 'Modern Indian Dhaba',
  hero_title = 'Chiranjeevi Dhaba',
  hero_subtitle = 'Hearty Indian classics, slow-cooked and served warm.',
  about_story = 'Sample placeholder story pending confirmation from the restaurant. Replace this text from Admin → Settings → Website content.',
  opening_hours = '{
    "0": {"closed": false, "open": "11:00", "close": "23:00"},
    "1": {"closed": false, "open": "11:00", "close": "23:00"},
    "2": {"closed": false, "open": "11:00", "close": "23:00"},
    "3": {"closed": false, "open": "11:00", "close": "23:00"},
    "4": {"closed": false, "open": "11:00", "close": "23:00"},
    "5": {"closed": false, "open": "11:00", "close": "23:30"},
    "6": {"closed": false, "open": "11:00", "close": "23:30"}
  }'::jsonb,
  booking_rules = '{
    "slotIntervalMinutes": 30,
    "slotDurationMinutes": 60,
    "seatsPerTable": 4,
    "tablesPerSlot": 10,
    "minGuests": 1,
    "maxGuests": 30,
    "maxAdvanceDays": 60,
    "minNoticeMinutes": 60,
    "autoConfirm": false
  }'::jsonb,
  tax_rate = 5,
  service_charge_rate = 0,
  currency = 'INR',
  timezone = 'Asia/Kolkata',
  online_ordering_enabled = true,
  qr_ordering_enabled = true,
  bill_request_enabled = true,
  is_demo_content = true
where id = 1;

-- ── Menu categories ─────────────────────────────────────────────────────────
insert into public.menu_categories (name, slug, description, sort_order) values
  ('Starters', 'starters', 'Char-grilled, crisp and freshly made to order.', 1),
  ('Main Course', 'main-course', 'Slow-cooked curries, biryanis and dhaba classics.', 2),
  ('Breads & Rice', 'breads-rice', 'Tandoori breads and fragrant rice preparations.', 3),
  ('Beverages', 'beverages', 'Cooling drinks and chai.', 4),
  ('Desserts', 'desserts', 'Something sweet to finish.', 5)
on conflict (slug) do nothing;

-- ── Menu items ──────────────────────────────────────────────────────────────
insert into public.menu_items
  (category_id, name, slug, description, price, is_vegetarian, is_available, is_featured, is_spicy, image_url, sort_order, prep_time_minutes, dietary_labels)
select c.id, v.name, v.slug, v.description, v.price, v.is_veg, true, v.featured, v.spicy, v.image, v.sort, v.prep, v.labels::jsonb
from (values
  ('starters', 'Paneer Tikka', 'paneer-tikka', 'Smoky char-grilled cottage cheese marinated in yoghurt and spices, served with mint chutney.', 260, true, true, false, '/images/dish-paneer-tikka.jpg', 1, 15, '["Gluten-free"]'),
  ('starters', 'Chicken 65', 'chicken-65', 'Crisp fried chicken tossed with curry leaves, green chilli and house spices.', 290, false, true, true, '/images/dish-tandoori-chicken.jpg', 2, 18, '[]'),
  ('starters', 'Veg Manchurian', 'veg-manchurian', 'Vegetable dumplings tossed in a tangy Indo-Chinese sauce.', 220, true, true, false, '/images/gallery-fritters.jpg', 3, 15, '[]'),
  ('starters', 'Samosa', 'samosa', 'Golden pastry parcels filled with spiced potato and peas.', 90, true, false, false, '/images/dish-samosa.jpg', 4, 8, '["Vegan"]'),
  ('main-course', 'Butter Chicken', 'butter-chicken', 'Tandoori chicken simmered in a silky tomato and butter gravy.', 380, false, true, true, '/images/dish-butter-chicken.jpg', 1, 22, '[]'),
  ('main-course', 'Paneer Butter Masala', 'paneer-butter-masala', 'Soft paneer cubes in a rich, mildly sweet tomato gravy.', 320, true, true, false, '/images/gallery-curry-bowl.jpg', 2, 18, '[]'),
  ('main-course', 'Dal Makhani', 'dal-makhani', 'Black lentils slow-cooked overnight with butter and cream.', 280, true, false, false, '/images/dish-dal-makhani.jpg', 3, 20, '[]'),
  ('main-course', 'Veg Biryani', 'veg-biryani', 'Aromatic basmati rice layered with seasonal vegetables and whole spices.', 280, true, true, false, '/images/dish-biryani.jpg', 4, 25, '[]'),
  ('main-course', 'Chicken Biryani', 'chicken-biryani', 'Dum-cooked basmati rice with spiced chicken and fried onions.', 360, false, true, true, '/images/dish-biryani.jpg', 5, 28, '[]'),
  ('main-course', 'Chole Bhature', 'chole-bhature', 'Spiced chickpea curry served with fluffy fried bhature.', 210, true, false, false, '/images/dish-chole-bhature.jpg', 6, 18, '[]'),
  ('breads-rice', 'Butter Naan', 'butter-naan', 'Tandoor-baked leavened bread brushed with butter.', 65, true, false, false, '/images/dish-naan-basket.jpg', 1, 8, '[]'),
  ('breads-rice', 'Garlic Naan', 'garlic-naan', 'Tandoori naan topped with garlic and coriander.', 80, true, false, false, '/images/dish-naan-basket.jpg', 2, 8, '[]'),
  ('breads-rice', 'Jeera Rice', 'jeera-rice', 'Basmati rice tempered with cumin and ghee.', 160, true, false, false, '/images/dish-jeera-rice.jpg', 3, 12, '["Gluten-free"]'),
  ('beverages', 'Fresh Lime Soda', 'fresh-lime-soda', 'Chilled soda with fresh lime — sweet or salted.', 90, true, false, false, '/images/gallery-copper.jpg', 1, 4, '["Vegan","Gluten-free"]'),
  ('beverages', 'Cold Coffee', 'cold-coffee', 'Thick, chilled coffee blended with milk and a touch of sugar.', 150, true, false, false, '/images/dish-mango-lassi.jpg', 2, 6, '["Gluten-free"]'),
  ('beverages', 'Masala Chai', 'masala-chai', 'House chai brewed with ginger, cardamom and cinnamon.', 60, true, false, false, '/images/dish-masala-chai.jpg', 3, 5, '["Gluten-free"]'),
  ('beverages', 'Mango Lassi', 'mango-lassi', 'Creamy yoghurt drink blended with ripe mango.', 140, true, false, false, '/images/dish-mango-lassi.jpg', 4, 5, '["Gluten-free"]'),
  ('desserts', 'Gulab Jamun', 'gulab-jamun', 'Warm milk dumplings soaked in cardamom syrup.', 120, true, false, false, '/images/dish-gulab-jamun.jpg', 1, 5, '[]')
) as v(cat_slug, name, slug, description, price, is_veg, featured, spicy, image, sort, prep, labels)
join public.menu_categories c on c.slug = v.cat_slug
on conflict (category_id, slug) do nothing;

-- ── Variants & add-ons (sample) ────────────────────────────────────────────
insert into public.menu_variants (item_id, name, price, is_default, sort_order)
select i.id, v.name, v.price, v.is_default, v.sort
from public.menu_items i
join (values
  ('paneer-tikka', 'Half', 150, false, 1),
  ('paneer-tikka', 'Full', 260, true, 2),
  ('butter-chicken', 'Half', 230, false, 1),
  ('butter-chicken', 'Full', 380, true, 2),
  ('veg-biryani', 'Regular', 280, true, 1),
  ('veg-biryani', 'Family Pack', 520, false, 2),
  ('fresh-lime-soda', 'Sweet', 90, true, 1),
  ('fresh-lime-soda', 'Salted', 90, false, 2)
) as v(item_slug, name, price, is_default, sort) on i.slug = v.item_slug
where not exists (
  select 1 from public.menu_variants mv where mv.item_id = i.id and mv.name = v.name
);

insert into public.menu_addons (item_id, name, price, sort_order)
select i.id, a.name, a.price, a.sort
from public.menu_items i
join (values
  ('butter-chicken', 'Extra gravy', 60, 1),
  ('butter-chicken', 'Extra butter', 20, 2),
  ('veg-biryani', 'Raita', 40, 1),
  ('veg-biryani', 'Extra salad', 25, 2),
  ('paneer-tikka', 'Extra mint chutney', 20, 1)
) as a(item_slug, name, price, sort) on i.slug = a.item_slug
where not exists (
  select 1 from public.menu_addons ma where ma.item_id = i.id and ma.name = a.name
);

-- ── Sample floor plan (demo tables) ────────────────────────────────────────
insert into public.table_sections (name, sort_order) values
  ('Ground Floor', 1),
  ('Terrace', 2)
on conflict (restaurant_id, name) do nothing;

insert into public.restaurant_tables (section_id, name, table_number, capacity, qr_token, sort_order)
select s.id, v.name, v.num, v.cap,
  replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  v.sort
from (values
  ('Ground Floor', 'Table 1', 1, 2, 1),
  ('Ground Floor', 'Table 2', 2, 4, 2),
  ('Ground Floor', 'Table 3', 3, 4, 3),
  ('Ground Floor', 'Table 4', 4, 6, 4),
  ('Terrace', 'Table 5', 5, 4, 5),
  ('Terrace', 'Table 6', 6, 6, 6)
) as v(section, name, num, cap, sort)
join public.table_sections s on s.name = v.section
on conflict (restaurant_id, name) do nothing;

insert into public.qr_codes (type, table_id, label, token, destination)
select 'table', t.id, t.name, t.qr_token, '/menu?table=' || t.qr_token
from public.restaurant_tables t
where not exists (select 1 from public.qr_codes q where q.token = t.qr_token);

insert into public.qr_codes (type, label, token, destination)
values ('menu', 'Main menu', 'menu', '/menu')
on conflict (token) do nothing;
