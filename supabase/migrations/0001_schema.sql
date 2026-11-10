-- Placeview: core schema. Run in the Supabase SQL editor, or with `supabase db push`.

create extension if not exists pg_trgm;

-- ---------- Enums ----------
create type tour_type as enum ('kuula', 'street_view', 'external', 'none');
create type publication_status as enum ('draft', 'published', 'archived');
create type inbox_status as enum ('new', 'contacted', 'closed');
create type service_type as enum ('virtual_tour', 'street_view', 'both', 'not_sure');
create type media_type as enum ('image', 'video');

-- ---------- Helpers ----------
create or replace function set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------- Admin users ----------
create table admin_users (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid not null unique references auth.users(id) on delete cascade,
  email text not null,
  role text not null default 'admin' check (role in ('admin')),
  created_at timestamptz not null default now()
);

-- SECURITY DEFINER so policies can check admin status without exposing admin_users.
create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admin_users where auth_user_id = auth.uid());
$$;

-- ---------- Taxonomy ----------
create table categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text,
  parent_id uuid references categories(id) on delete set null,
  -- Which category-specific field schema the admin form and listing page use
  -- (hotel, real_estate, wedding, event, conference, education, gallery, small_business).
  detail_schema text,
  display_order int not null default 0,
  created_at timestamptz not null default now()
);
create index categories_parent_idx on categories(parent_id);

create table locations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  province text,
  display_order int not null default 0,
  created_at timestamptz not null default now()
);

create table amenities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  category_id uuid references categories(id) on delete set null
);

-- ---------- Venues ----------
create table venues (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  category_id uuid not null references categories(id),
  location_id uuid references locations(id),
  description text,
  short_description text check (char_length(short_description) <= 200),
  address text,
  latitude numeric(9,6) check (latitude between -90 and 90),
  longitude numeric(9,6) check (longitude between -180 and 180),
  phone text,
  email text,
  whatsapp text check (whatsapp is null or whatsapp ~ '^[0-9]{8,15}$'),
  website text,
  price_from numeric(12,2) check (price_from >= 0),
  price_to numeric(12,2),
  currency text not null default 'ZMW',
  capacity_min int check (capacity_min >= 0),
  capacity_max int,
  details jsonb not null default '{}'::jsonb,
  featured_image text,
  tour_type tour_type not null default 'none',
  tour_url text,
  tour_preview_image text,
  tour_available boolean generated always as (tour_type <> 'none' and tour_url is not null) stored,
  publication_status publication_status not null default 'draft',
  published_at timestamptz,
  featured boolean not null default false,
  verified boolean not null default false,
  last_verified_at timestamptz,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint price_range_ok check (price_to is null or price_from is null or price_to >= price_from),
  constraint capacity_range_ok check (capacity_max is null or capacity_min is null or capacity_max >= capacity_min),
  constraint tour_url_https check (tour_url is null or tour_url ~ '^https://')
);
create trigger venues_updated before update on venues for each row execute function set_updated_at();

create index venues_status_featured_idx on venues(publication_status, featured desc, published_at desc);
create index venues_category_idx on venues(category_id);
create index venues_location_idx on venues(location_id);
create index venues_name_trgm_idx on venues using gin (name gin_trgm_ops);
create index venues_details_idx on venues using gin (details);

create table venue_media (
  id uuid primary key default gen_random_uuid(),
  venue_id uuid not null references venues(id) on delete cascade,
  media_url text not null,
  media_type media_type not null default 'image',
  caption text,
  alt_text text,
  display_order int not null default 0,
  is_featured boolean not null default false,
  created_at timestamptz not null default now()
);
create index venue_media_order_idx on venue_media(venue_id, display_order);
create unique index venue_media_one_featured on venue_media(venue_id) where is_featured;

create table venue_amenities (
  venue_id uuid not null references venues(id) on delete cascade,
  amenity_id uuid not null references amenities(id) on delete cascade,
  primary key (venue_id, amenity_id)
);
create index venue_amenities_amenity_idx on venue_amenities(amenity_id);

-- ---------- Inbound messages ----------
create table enquiries (
  id uuid primary key default gen_random_uuid(),
  venue_id uuid references venues(id) on delete set null,
  name text not null check (char_length(name) between 1 and 120),
  email text check (email is null or email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text check (phone is null or char_length(phone) <= 30),
  message text not null check (char_length(message) between 1 and 2000),
  status inbox_status not null default 'new',
  created_at timestamptz not null default now()
);
create index enquiries_status_idx on enquiries(status, created_at desc);

create table service_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  business_name text not null check (char_length(business_name) between 1 and 160),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text not null check (char_length(phone) between 6 and 30),
  category text,
  location text,
  service_type service_type not null default 'not_sure',
  message text check (message is null or char_length(message) <= 2000),
  status inbox_status not null default 'new',
  created_at timestamptz not null default now()
);
create index service_requests_status_idx on service_requests(status, created_at desc);
