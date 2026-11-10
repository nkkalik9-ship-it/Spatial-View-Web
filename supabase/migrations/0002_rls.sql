-- Placeview: Row Level Security and storage policies.

alter table admin_users      enable row level security;
alter table categories       enable row level security;
alter table locations        enable row level security;
alter table amenities        enable row level security;
alter table venues           enable row level security;
alter table venue_media      enable row level security;
alter table venue_amenities  enable row level security;
alter table enquiries        enable row level security;
alter table service_requests enable row level security;

-- ---------- admin_users: admins can read; writes only via SQL editor / service role ----------
create policy "admins read admin_users" on admin_users for select using (is_admin());

-- ---------- Taxonomy: public read, admin write ----------
create policy "public read categories" on categories for select using (true);
create policy "admin write categories" on categories for all using (is_admin()) with check (is_admin());

create policy "public read locations" on locations for select using (true);
create policy "admin write locations" on locations for all using (is_admin()) with check (is_admin());

create policy "public read amenities" on amenities for select using (true);
create policy "admin write amenities" on amenities for all using (is_admin()) with check (is_admin());

-- ---------- Venues: public sees published only ----------
create policy "public read published venues" on venues
  for select using (publication_status = 'published');
create policy "admin all venues" on venues
  for all using (is_admin()) with check (is_admin());

create policy "public read media of published venues" on venue_media
  for select using (exists (
    select 1 from venues v where v.id = venue_media.venue_id and v.publication_status = 'published'));
create policy "admin all media" on venue_media
  for all using (is_admin()) with check (is_admin());

create policy "public read amenities of published venues" on venue_amenities
  for select using (exists (
    select 1 from venues v where v.id = venue_amenities.venue_id and v.publication_status = 'published'));
create policy "admin all venue_amenities" on venue_amenities
  for all using (is_admin()) with check (is_admin());

-- ---------- Enquiries and quote requests: anyone may submit, only admins may read ----------
-- Status is forced to 'new' and the venue (if given) must be published, so visitors cannot spoof state.
create policy "public insert enquiries" on enquiries
  for insert to anon, authenticated
  with check (
    status = 'new'
    and (venue_id is null or exists (
      select 1 from venues v where v.id = venue_id and v.publication_status = 'published'))
  );
create policy "admin all enquiries" on enquiries
  for all using (is_admin()) with check (is_admin());

create policy "public insert service_requests" on service_requests
  for insert to anon, authenticated with check (status = 'new');
create policy "admin all service_requests" on service_requests
  for all using (is_admin()) with check (is_admin());

-- ---------- Storage: public bucket for images, admin-only writes ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('venue-media', 'venue-media', true, 5242880, array['image/webp','image/jpeg','image/png','image/avif'])
on conflict (id) do nothing;

create policy "public read venue-media" on storage.objects
  for select using (bucket_id = 'venue-media');
create policy "admin insert venue-media" on storage.objects
  for insert with check (bucket_id = 'venue-media' and is_admin());
create policy "admin update venue-media" on storage.objects
  for update using (bucket_id = 'venue-media' and is_admin());
create policy "admin delete venue-media" on storage.objects
  for delete using (bucket_id = 'venue-media' and is_admin());

-- Note: anonymous INSERT on enquiries/service_requests is open by design (public forms).
-- Spam control: the forms use a honeypot field and server-side validation (zod) before insert.
