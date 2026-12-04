"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { RotateCcw, Upload } from "lucide-react";
import { removeCover, syncCoverUpload, type CoverScope } from "@/lib/actions/covers";
import type { SiteCovers } from "@/lib/queries/venues";
import { createBrowserSupabase } from "@/lib/supabase/browser";
import type { Category, Location } from "@/lib/types";
import { HeroArt } from "@/components/ui/HeroArt";
import { PlaceholderArt } from "@/components/ui/PlaceholderArt";

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const EXT_BY_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

function CoverSlot({
  title,
  subtitle,
  imageUrl,
  isOverride,
  scope,
  slug,
  fallback,
  aspect = "aspect-[4/3]",
}: {
  title: string;
  subtitle?: string;
  imageUrl: string | null;
  isOverride: boolean;
  scope: CoverScope;
  slug?: string;
  fallback: React.ReactNode;
  aspect?: string;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onPick(file: File | undefined) {
    if (!file) return;
    const ext = EXT_BY_MIME[file.type];
    if (!ext) {
      setError("Please select a JPG, PNG, WebP, or AVIF image.");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setError("Image must be 5 MB or smaller.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const supabase = createBrowserSupabase();
      const ts = Date.now();
      const path =
        scope === "hero"
          ? `covers/hero--${ts}.${ext}`
          : scope === "category"
            ? `covers/categories/${slug}--${ts}.${ext}`
            : `covers/locations/${slug}--${ts}.${ext}`;

      const { error: uploadErr } = await supabase.storage
        .from("venue-media")
        .upload(path, file, { contentType: file.type, cacheControl: "31536000" });
      if (uploadErr) throw new Error(uploadErr.message);

      const res = await syncCoverUpload(scope, slug, path);
      if (!res.ok) throw new Error(res.message ?? "Could not save cover.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function onReset() {
    setBusy(true);
    setError("");
    try {
      const res = await removeCover(scope, slug);
      if (!res.ok) throw new Error(res.message ?? "Could not reset cover.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Reset failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-line bg-white shadow-xs">
      <div className={`relative ${aspect} w-full overflow-hidden bg-sand`}>
        {imageUrl ? (
          <Image src={imageUrl} alt={title} fill sizes="(min-width:1024px) 33vw, 100vw" className="object-cover" />
        ) : (
          fallback
        )}
        <span
          className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white ${
            isOverride ? "bg-[#1DB954]" : "bg-[#28282B]/85"
          }`}
        >
          {isOverride ? "Custom cover" : imageUrl ? "From venue" : "Default artwork"}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h3 className="text-sm font-bold text-ink">{title}</h3>
          {subtitle && <p className="text-xs text-muted">{subtitle}</p>}
        </div>

        {error && <p role="alert" className="text-xs text-red-700">{error}</p>}

        <div className="mt-auto flex items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            disabled={busy}
            onChange={(e) => onPick(e.target.files?.[0])}
            className="hidden"
          />
          <button
            type="button"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
            className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-[#1DB954] px-3 text-xs font-bold text-white transition-all duration-100 hover:bg-[#18A34A] active:scale-[0.97] disabled:opacity-60"
          >
            <Upload size={14} />
            {busy ? "Saving…" : isOverride || imageUrl ? "Change photo" : "Upload photo"}
          </button>

          {isOverride && (
            <button
              type="button"
              disabled={busy}
              onClick={onReset}
              aria-label={`Reset ${title} to default`}
              title="Reset to default"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-line text-muted transition-all duration-100 hover:bg-sand hover:text-ink active:scale-[0.97] disabled:opacity-60"
            >
              <RotateCcw size={15} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function CoverManager({
  categories,
  locations,
  covers,
  heroFallback,
}: {
  categories: Category[];
  locations: Location[];
  covers: SiteCovers;
  heroFallback: string | null;
}) {
  return (
    <div className="space-y-10">
      {/* Homepage Hero */}
      <section className="space-y-3">
        <div>
          <h2 className="font-display text-xl text-ink">Homepage Hero</h2>
          <p className="text-xs text-muted">
            Background photo behind the main search banner on the homepage.
          </p>
        </div>
        <div className="max-w-2xl">
          <CoverSlot
            title="Hero Background"
            subtitle="Recommended: wide landscape photo (1600px+)"
            imageUrl={covers.hero ?? heroFallback}
            isOverride={covers.overrides.hero}
            scope="hero"
            aspect="aspect-[16/9]"
            fallback={
              <div className="relative h-full w-full bg-[#28282B]">
                <HeroArt />
              </div>
            }
          />
        </div>
      </section>

      {/* Categories */}
      <section className="space-y-3">
        <div>
          <h2 className="font-display text-xl text-ink">Category Covers</h2>
          <p className="text-xs text-muted">
            Photos shown on the &ldquo;Browse by Category&rdquo; tiles (Hotels, Real Estate, etc.).
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <CoverSlot
              key={c.id}
              title={c.name}
              subtitle={`/${c.slug}`}
              imageUrl={covers.categories[c.slug] ?? null}
              isOverride={!!covers.overrides.categories[c.slug]}
              scope="category"
              slug={c.slug}
              fallback={<PlaceholderArt schema={c.detail_schema} seed={c.slug} />}
            />
          ))}
        </div>
      </section>

      {/* Locations */}
      <section className="space-y-3">
        <div>
          <h2 className="font-display text-xl text-ink">Town Covers</h2>
          <p className="text-xs text-muted">
            Photos shown on the &ldquo;Explore by Town&rdquo; tiles on the homepage.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {locations.map((l) => (
            <CoverSlot
              key={l.id}
              title={l.name}
              subtitle={l.province ?? `/${l.slug}`}
              imageUrl={covers.locations[l.slug] ?? null}
              isOverride={!!covers.overrides.locations[l.slug]}
              scope="location"
              slug={l.slug}
              fallback={<PlaceholderArt schema={null} seed={`town-${l.slug}`} iconSize={36} />}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
