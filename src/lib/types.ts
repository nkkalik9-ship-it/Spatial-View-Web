import type { TourType } from "@/config/site";

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  parent_id: string | null;
  detail_schema: string | null;
  display_order: number;
};

export type Location = { id: string; name: string; slug: string; province: string | null; display_order: number };

export type Amenity = { id: string; name: string; slug: string };

export type VenueMedia = {
  id: string;
  media_url: string;
  media_type: "image" | "video";
  caption: string | null;
  alt_text: string | null;
  display_order: number;
  is_featured: boolean;
};

export type Venue = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  short_description: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  phone: string | null;
  email: string | null;
  whatsapp: string | null;
  website: string | null;
  price_from: number | null;
  price_to: number | null;
  currency: string;
  capacity_min: number | null;
  capacity_max: number | null;
  details: Record<string, unknown>;
  featured_image: string | null;
  tour_type: TourType;
  tour_url: string | null;
  tour_preview_image: string | null;
  tour_available: boolean;
  featured: boolean;
  verified: boolean;
  is_demo: boolean;
  published_at: string | null;
  category: { name: string; slug: string; detail_schema: string | null } | null;
  location: { name: string; slug: string } | null;
};

export type VenueDetail = Venue & {
  venue_media: VenueMedia[];
  venue_amenities: { amenity: Amenity | null }[];
};

export type DirectoryFilters = {
  q?: string;
  category?: string;
  town?: string;
  tour?: boolean;
  saved?: boolean;
  view?: "grid" | "map";
  guests?: number;
  amenities?: string[];
  sort?: "featured" | "recent" | "alphabetical";
  limit?: number;
};

/** What get_shared_venue() returns for a valid private share link. */
export type SharedVenue = {
  share: { label: string | null; hide_contact: boolean };
  venue: {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    short_description: string | null;
    address: string | null;
    latitude: number | null;
    longitude: number | null;
    phone: string | null;
    email: string | null;
    whatsapp: string | null;
    website: string | null;
    price_from: number | null;
    price_to: number | null;
    currency: string;
    capacity_min: number | null;
    capacity_max: number | null;
    details: Record<string, unknown>;
    featured_image: string | null;
    tour_type: TourType;
    tour_url: string | null;
    tour_preview_image: string | null;
    tour_available: boolean;
  };
  category: { name: string; slug: string; detail_schema: string | null } | null;
  location: { name: string; slug: string } | null;
  media: VenueMedia[];
  amenities: string[];
};
