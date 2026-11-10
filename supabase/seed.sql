-- Placeview seed. Part 1 (taxonomy) is needed in production. Part 2 (demo venues) is DEV ONLY.

-- ===== Part 1: taxonomy (safe for production) =====
insert into categories (name, slug, description, detail_schema, display_order) values
  ('Hotels & Lodges', 'hotels-lodges', 'Hotels, lodges and guesthouses you can explore before you book.', 'hotel', 1),
  ('Real Estate', 'real-estate', 'Residential and commercial properties for sale or rent.', 'real_estate', 2),
  ('Wedding Venues', 'wedding-venues', 'Gardens, halls and lodges for weddings.', 'wedding', 3),
  ('Event Venues', 'event-venues', 'Spaces for parties, launches and gatherings.', 'event', 4),
  ('Conference Centres', 'conference-centres', 'Conference halls and meeting facilities.', 'conference', 5),
  ('Universities & Colleges', 'universities-colleges', 'Campuses, faculties and facilities.', 'education', 6),
  ('Art Galleries', 'art-galleries', 'Galleries, exhibitions and artists.', 'gallery', 7),
  ('Small Businesses', 'small-businesses', 'Shops, gyms, salons and restaurants.', 'small_business', 8)
on conflict (slug) do nothing;

insert into locations (name, slug, province, display_order) values
  ('Lusaka', 'lusaka', 'Lusaka', 1),
  ('Livingstone', 'livingstone', 'Southern', 2),
  ('Ndola', 'ndola', 'Copperbelt', 3),
  ('Kitwe', 'kitwe', 'Copperbelt', 4)
on conflict (slug) do nothing;

insert into amenities (name, slug) values
  ('Wi-Fi', 'wi-fi'), ('Parking', 'parking'), ('Swimming pool', 'swimming-pool'),
  ('Restaurant', 'restaurant'), ('Air conditioning', 'air-conditioning'),
  ('Garden', 'garden'), ('Catering', 'catering'), ('Projector', 'projector'),
  ('Backup power', 'backup-power'), ('Security', 'security'), ('Accessible entrance', 'accessible-entrance')
on conflict (slug) do nothing;

-- ===== Part 2: DEMO DATA (development only; remove before launch) =====
-- All demo venues are flagged is_demo = true and have no images. Delete with:
--   delete from venues where is_demo;
insert into venues (name, slug, category_id, location_id, short_description, description, address,
  phone, whatsapp, price_from, price_to, capacity_min, capacity_max, details,
  tour_type, tour_url, publication_status, published_at, featured, is_demo)
select
  v.name, v.slug, c.id, l.id, v.short_description, v.description, v.address,
  '+260 970 000 000', '260970000000', v.price_from, v.price_to, v.cap_min, v.cap_max, v.details::jsonb,
  v.tour_type::tour_type, v.tour_url, 'published', now(), v.featured, true
from (values
  ('DEMO Acacia Garden Lodge', 'demo-acacia-garden-lodge', 'hotels-lodges', 'lusaka',
   'A fictional garden lodge used for development.', 'Demo listing. Replace with a real venue.', 'Demo Road, Lusaka',
   1200, 2500, null, null, '{"rooms":12,"star_rating":4}', 'none', null, true),
  ('DEMO Riverside Wedding Gardens', 'demo-riverside-wedding-gardens', 'wedding-venues', 'livingstone',
   'A fictional wedding venue used for development.', 'Demo listing. Replace with a real venue.', 'Demo Drive, Livingstone',
   15000, 40000, 50, 300, '{"packages":["Garden","Full-day"],"catering":true}', 'none', null, true),
  ('DEMO Copperbelt Conference Hall', 'demo-copperbelt-conference-hall', 'conference-centres', 'kitwe',
   'A fictional conference centre used for development.', 'Demo listing. Replace with a real venue.', 'Demo Avenue, Kitwe',
   8000, 20000, 20, 400, '{"seating":["theatre","classroom","boardroom"]}', 'none', null, false)
) as v(name, slug, cat_slug, loc_slug, short_description, description, address, price_from, price_to, cap_min, cap_max, details, tour_type, tour_url, featured)
join categories c on c.slug = v.cat_slug
join locations l on l.slug = v.loc_slug
on conflict (slug) do nothing;
