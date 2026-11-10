"use server";

import { z } from "zod";
import { createPublicClient } from "@/lib/supabase/public";
import type { FormState } from "@/lib/actions/enquiry";

const quoteSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name").max(120),
  business_name: z.string().trim().min(1, "Please enter your business name").max(160),
  email: z.string().trim().email("Enter a valid email").max(200),
  phone: z.string().trim().min(6, "Enter a phone or WhatsApp number").max(30),
  category: z.string().trim().max(80).optional(),
  location: z.string().trim().max(120).optional(),
  service_type: z.enum(["virtual_tour", "street_view", "both", "not_sure"]),
  message: z.string().trim().max(2000).optional(),
});

export async function submitQuote(_prev: FormState, formData: FormData): Promise<FormState> {
  if (formData.get("company_site")) return { ok: true, message: "Thank you. We'll be in touch." }; // honeypot

  const parsed = quoteSchema.safeParse({
    name: formData.get("name"),
    business_name: formData.get("business_name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    category: formData.get("category") || undefined,
    location: formData.get("location") || undefined,
    service_type: formData.get("service_type") || "not_sure",
    message: formData.get("message") || undefined,
  });
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[String(i.path[0] ?? "form")] ??= i.message;
    return { ok: false, message: "Please fix the highlighted fields.", errors };
  }

  const { error } = await createPublicClient().from("service_requests").insert(parsed.data);
  if (error) return { ok: false, message: "Sorry, we couldn't send your request. Please try WhatsApp or try again shortly." };
  return { ok: true, message: "Thank you! We've received your request and will reply with a quote soon." };
}
