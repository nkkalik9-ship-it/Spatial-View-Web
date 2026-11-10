import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { site } from "@/config/site";
import { Container } from "@/components/ui/Container";
import { telLink, whatsappLink } from "@/lib/format";

export const metadata: Metadata = {
  title: "Contact",
  description: `Get in touch with ${site.name} by WhatsApp, phone or email.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const wa = whatsappLink(site.contact.whatsapp, `Hello ${site.name}`);
  return (
    <main>
      <Container className="max-w-3xl py-14">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bronze">Contact</p>
        <h1 className="font-display mt-3 text-4xl sm:text-5xl">Get in touch</h1>
        <ul className="mt-10 space-y-5 text-lg">
          {wa && (
            <li>
              <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-3 hover:text-forest">
                <MessageCircle className="text-bronze" size={20} /> WhatsApp us
              </a>
            </li>
          )}
          <li>
            <a href={telLink(site.contact.phone) ?? "#"} className="inline-flex items-center gap-3 hover:text-forest">
              <Phone className="text-bronze" size={20} /> {site.contact.phone}
            </a>
          </li>
          <li>
            <a href={`mailto:${site.contact.email}`} className="inline-flex items-center gap-3 hover:text-forest">
              <Mail className="text-bronze" size={20} /> {site.contact.email}
            </a>
          </li>
          <li className="flex items-center gap-3">
            <MapPin className="text-bronze" size={20} /> {site.contact.address}
          </li>
        </ul>
        <p className="mt-10 text-muted">
          Want a virtual tour for your business?{" "}
          <Link href="/services/quote" className="font-semibold text-forest hover:underline">Request a quote</Link>.
        </p>
      </Container>
    </main>
  );
}
