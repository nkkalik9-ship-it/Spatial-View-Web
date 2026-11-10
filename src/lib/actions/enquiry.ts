"use server";

import { z } from "zod";
import { createPublicClient } from "@/lib/supabase/public";

export type FormState = { ok: boolean; message: string; errors?: Record<string, string> };

const enquirySchema = z
  .object({
    venue_id: z.string().uuid().optional(),
    name: z.string().trim().min(1, "Please enter your name").max(120),
    email: z.string().trim().email("Enter a valid email").max(200).optional().or(z.literal("")),
    phone: z.string().trim().max(30).optional(),
    message: z.string().trim().min(5, "Please write a short message").max(2000),
  })
  .refine((d) => d.email || d.phone, { message: "Give an email or phone number so we can reply", path: ["email"] });

function flatten(err: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of err.issues) out[String(issue.path[0] ?? "form")] ??= issue.message;
  return out;
}

export async function submitEnquiry(_prev: FormState, formData: FormData): Promise<FormState> {
  // Honeypot: real visitors never see or fill this field.
  if (formData.get("company_site")) return { ok: true, message: "Thank you. We'll be in touch." };

  const parsed = enquirySchema.safeParse({
    venue_id: formData.get("venue_id") || undefined,
    name: formData.get("name"),
    email: formData.get("email") ?? "",
    phone: formData.get("phone") ?? "",
    message: formData.get("message"),
  });
  if (!parsed.success) return { ok: false, message: "Please fix the highlighted fields.", errors: flatten(parsed.error) };

  const d = parsed.data;
  const { error } = await createPublicClient().from("enquiries").insert({
    venue_id: d.venue_id ?? null,
    name: d.name,
    email: d.email || null,
    phone: d.phone || null,
    message: d.message,
  });
  if (error) return { ok: false, message: "Sorry, we couldn't send your message. Please try WhatsApp or try again shortly." };
  return { ok: true, message: "Thank you! Your message has been sent and we'll reply soon." };
}
