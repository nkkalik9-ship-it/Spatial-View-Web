import { z } from "zod";
import { SLUG_RE } from "@/lib/slug";

/** "" -> undefined so optional fields can be left blank. */
const blank = (v: unknown) => (typeof v === "string" && v.trim() === "" ? undefined : v);
const optText = (max: number) => z.preprocess(blank, z.string().trim().max(max).optional());
const optNum = (min = 0) => z.preprocess(blank, z.coerce.number().min(min).optional());
const optInt = () => z.preprocess(blank, z.coerce.number().int().min(0).optional());

/** Zambian numbers: strip punctuation, turn a leading 0 into the 260 country code. */
export function normaliseWhatsapp(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0")) return `260${digits.slice(1)}`;
  return digits;
}

export const venueSchema = z
  .object({
    name: z.string().trim().min(2, "Enter the venue name").max(160),
    slug: z.string().trim().toLowerCase().regex(SLUG_RE, "Use lowercase letters, numbers and dashes only").max(100),
    category_id: z.string().uuid("Choose a category"),
    location_id: z.preprocess(blank, z.string().uuid().optional()),
    short_description: optText(200),
    description: optText(8000),
    address: optText(300),
    latitude: z.preprocess(blank, z.coerce.number().min(-90).max(90).optional()),
    longitude: z.preprocess(blank, z.coerce.number().min(-180).max(180).optional()),
    phone: optText(30),
    email: z.preprocess(blank, z.string().trim().email("Enter a valid email").max(200).optional()),
    whatsapp: z.preprocess(
      (v) => (typeof v === "string" && v.trim() ? normaliseWhatsapp(v) : undefined),
      z.string().regex(/^[0-9]{8,15}$/, "Enter a valid WhatsApp number").optional()
    ),
    website: z.preprocess(blank, z.string().trim().url("Enter a full website address starting with https://").refine((u) => /^https?:\/\//.test(u), "Must start with http:// or https://").optional()),
    price_from: optNum(),
    price_to: optNum(),
    capacity_min: optInt(),
    capacity_max: optInt(),
    featured: z.boolean(),
    verified: z.boolean(),
  })
  .refine((d) => d.price_to == null || d.price_from == null || d.price_to >= d.price_from, {
    message: "“Price to” must be at least “price from”",
    path: ["price_to"],
  })
  .refine((d) => d.capacity_max == null || d.capacity_min == null || d.capacity_max >= d.capacity_min, {
    message: "Maximum capacity must be at least the minimum",
    path: ["capacity_max"],
  });

const GOOGLE_HOSTS = ["google.com", "maps.google.com", "goo.gl", "maps.app.goo.gl", "g.co"];

export const tourSchema = z
  .object({
    tour_type: z.enum(["kuula", "street_view", "external", "none"]),
    tour_url: z.preprocess(blank, z.string().trim().url("Enter a full link starting with https://").optional()),
    tour_preview_image: z.preprocess(blank, z.string().trim().url().optional()),
  })
  .superRefine((d, ctx) => {
    if (d.tour_type === "none") return;
    if (!d.tour_url) {
      ctx.addIssue({ code: "custom", path: ["tour_url"], message: "Paste the tour link" });
      return;
    }
    let u: URL;
    try {
      u = new URL(d.tour_url);
    } catch {
      ctx.addIssue({ code: "custom", path: ["tour_url"], message: "That is not a valid link" });
      return;
    }
    if (u.protocol !== "https:") ctx.addIssue({ code: "custom", path: ["tour_url"], message: "The link must start with https://" });
    const host = u.hostname.replace(/^www\./, "");
    if (d.tour_type === "kuula" && host !== "kuula.co")
      ctx.addIssue({ code: "custom", path: ["tour_url"], message: "A Kuula link should start with https://kuula.co/" });
    if (d.tour_type === "street_view" && !GOOGLE_HOSTS.includes(host))
      ctx.addIssue({ code: "custom", path: ["tour_url"], message: "Paste a Google Maps / Street View link" });
  });
