import type { Metadata } from "next";
import { CoverManager } from "@/components/admin/CoverManager";
import { requireAdmin } from "@/lib/auth";
import { getCategories, getCovers, getFeaturedVenues, getLocations } from "@/lib/queries/venues";

export const metadata: Metadata = { title: "Site covers" };
export const dynamic = "force-dynamic";

export default async function AdminCoversPage() {
  await requireAdmin();
  const [categories, locations, covers, featured] = await Promise.all([
    getCategories(),
    getLocations(),
    getCovers(),
    getFeaturedVenues(6),
  ]);

  const heroFallback = featured.find((v) => v.featured_image)?.featured_image ?? null;

  return (
    <div className="max-w-5xl space-y-8">
      <div>
        <h1 className="font-display text-3xl">Site &amp; category covers</h1>
        <p className="mt-2 text-sm text-muted">
          Upload custom photos for the homepage hero, category tiles, and town tiles. Images are uploaded at their
          original quality (JPG, PNG, WebP, or AVIF up to 5 MB).
        </p>
      </div>
      <CoverManager
        categories={categories}
        locations={locations}
        covers={covers}
        heroFallback={heroFallback}
      />
    </div>
  );
}
