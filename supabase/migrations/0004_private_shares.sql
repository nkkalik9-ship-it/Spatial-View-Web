-- Placeview: private listings shared by link, plus a storage-listing security fix.
-- Run AFTER 0003_private_status.sql has completed.

-- ---------- Share links ----------
create table private_shares (
  id uuid primary key default gen_random_uuid(),
  venue_id uuid not null references venues(id) on delete cascade,
  -- 32 hex characters from a cryptographically secure UUID: 122 bits, not guessable.
  token text not null unique default replace(gen_random_uuid()::text, '-', ''),
  label text check (label is null or char_length(label) <= 100),
  hide_contact boolean not null default false,
  expires_at timestamptz,
  revoked_at timestamptz,
  view_count int not null default 0,
  last_viewed_at timestamptz,
  created_at timestamptz not null default now(),
  constraint private_shares_token_format check (token ~ '^[a-f0-9]{32}$')
);
create index private_shares_venue_idx on private_shares(venue_id);

alter table private_shares enable row level security;
-- Only admins can read or change share links directly. Visitors go through get_shared_venue().
create policy "admin all private_shares" on private_shares
  for all using (is_admin()) with check (is_admin());

-- ---------- Lookup used by the /view/[token] page ----------
-- SECURITY DEFINER: runs with the owner's rights so it can read a private listing, but it returns
-- data only when the token is valid, not revoked, not expired, and the listing is private or published.
-- Wrong, revoked and expired tokens all return null (the page cannot tell them apart).
create or replace function get_shared_venue(p_token text, p_count boolean default true)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  s private_shares;
  v venues;
begin
  if p_token is null or p_token !~ '^[a-f0-9]{32}$' then
    return null;
  end if;

  select * into s
  from private_shares
  where token = p_token
    and revoked_at is null
    and (expires_at is null or expires_at > now());
  if not found then
    return null;
  end if;

  select * into v
  from venues
  where id = s.venue_id and publication_status in ('private', 'published');
  if not found then
    return null;
  end if;

  if p_count then
    update private_shares
       set view_count = view_count + 1, last_viewed_at = now()
     where id = s.id;
  end if;

  return jsonb_build_object(
    'share', jsonb_build_object('label', s.label, 'hide_contact', s.hide_contact),
    'venue', jsonb_build_object(
      'id', v.id, 'name', v.name, 'slug', v.slug, 'description', v.description,
      'short_description', v.short_description, 'address', v.address,
      'latitude', v.latitude, 'longitude', v.longitude,
      'phone', v.phone, 'email', v.email, 'whatsapp', v.whatsapp, 'website', v.website,
      'price_from', v.price_from, 'price_to', v.price_to, 'currency', v.currency,
      'capacity_min', v.capacity_min, 'capacity_max', v.capacity_max, 'details', v.details,
      'featured_image', v.featured_image, 'tour_type', v.tour_type, 'tour_url', v.tour_url,
      'tour_preview_image', v.tour_preview_image, 'tour_available', v.tour_available
    ),
    'category', (select jsonb_build_object('name', c.name, 'slug', c.slug, 'detail_schema', c.detail_schema)
                 from categories c where c.id = v.category_id),
    'location', (select jsonb_build_object('name', l.name, 'slug', l.slug)
                 from locations l where l.id = v.location_id),
    'media', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', m.id, 'media_url', m.media_url, 'media_type', m.media_type, 'caption', m.caption,
               'alt_text', m.alt_text, 'display_order', m.display_order, 'is_featured', m.is_featured)
             order by m.display_order)
      from venue_media m where m.venue_id = v.id), '[]'::jsonb),
    'amenities', coalesce((
      select jsonb_agg(a.name order by a.name)
      from venue_amenities va join amenities a on a.id = va.amenity_id
      where va.venue_id = v.id), '[]'::jsonb)
  );
end;
$$;

revoke all on function get_shared_venue(text, boolean) from public;
grant execute on function get_shared_venue(text, boolean) to anon, authenticated;

-- ---------- Storage security fix ----------
-- The old "public read venue-media" policy let anyone LIST every file in the bucket through the API,
-- which would reveal draft and private photos. Public buckets serve files by URL without any policy,
-- so the policy is not needed for the website. Admins keep read access for the admin panel.
drop policy if exists "public read venue-media" on storage.objects;
create policy "admin read venue-media" on storage.objects
  for select using (bucket_id = 'venue-media' and is_admin());
