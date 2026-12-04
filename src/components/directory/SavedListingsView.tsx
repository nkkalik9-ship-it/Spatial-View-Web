"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Bookmark } from "lucide-react";
import { useBookmarks } from "@/lib/bookmarks";
import { createBrowserSupabase } from "@/lib/supabase/browser";
import type { Venue } from "@/lib/types";
import { ListingCard } from "@/components/directory/ListingCard";
import { DiscoverMap } from "@/components/directory/DiscoverMap";

const SAVED_SELECT = `
  id, name, slug, short_description, address, latitude, longitude, price_from, price_to, currency,
  capacity_min, capacity_max, featured_image, tour_type, tour_url, tour_preview_image,
  tour_available, featured, verified, is_demo, published_at,
  category:categories(name, slug, detail_schema),
  location:locations(name, slug)
`;

export function SavedListingsView({ view }: { view: "grid" | "map" }) {
  const { ids, hydrated } = useBookmarks();
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!hydrated) return;
    if (ids.length === 0) {
      setVenues([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    const supabase = createBrowserSupabase();
    supabase
      .from("venues")
      .select(SAVED_SELECT)
      .in("id", ids)
      .then(({ data }) => {
        if (cancelled) return;
        const rows = (data ?? []) as unknown as Venue[];
        // Preserve the order the user bookmarked them
        const byId = new Map(rows.map((v) => [v.id, v]));
        setVenues(ids.map((id) => byId.get(id)).filter((v): v is Venue => !!v));
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [ids, hydrated]);

  if (!hydrated || loading) {
    return (
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-72 animate-pulse rounded-xl border border-[#E5E7EB] bg-white" />
        ))}
      </div>
    );
  }

  if (venues.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[#E5E7EB] bg-white px-6 py-20 text-center shadow-xs">
        <Bookmark className="mx-auto text-[#9CA3AF]" size={36} />
        <h2 className="mt-4 text-xl font-bold text-[#28282B]">No saved places yet</h2>
        <p className="mt-1.5 text-xs text-[#6B7280]">
          Tap the bookmark icon on any listing card to save it here for quick access.
        </p>
        <Link
          href="/discover"
          className="mt-6 inline-flex min-h-[44px] items-center rounded-[10px] bg-[#1DB954] px-5 py-2.5 text-xs font-bold text-white shadow-xs transition-all duration-100 hover:bg-[#18A34A] active:scale-[0.97]"
        >
          Browse All Places
        </Link>
      </div>
    );
  }

  return view === "map" ? (
    <DiscoverMap venues={venues} />
  ) : (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {venues.map((v, i) => (
        <ListingCard key={v.id} venue={v} priority={i < 3} />
      ))}
    </div>
  );
}
