import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { site } from "@/config/site";
import { Container } from "@/components/ui/Container";
import { getCategories } from "@/lib/queries/venues";

export async function Footer() {
  const categories = await getCategories().catch(() => []);
  return (
    <footer className="mt-24 bg-forest-dark text-sand">
      <Container className="grid gap-12 py-16 md:grid-cols-4">
        <div className="md:col-span-1">
          <p className="font-display text-2xl text-white">{site.name}</p>
          <p className="mt-3 text-sm leading-relaxed text-sand/80">{site.description}</p>
        </div>
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-bronze">Explore</h3>
          <ul className="mt-4 space-y-2 text-sm">
            {site.nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="hover:text-white">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-bronze">Categories</h3>
          <ul className="mt-4 space-y-2 text-sm">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={`/categories/${c.slug}`} className="hover:text-white">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-bronze">Contact</h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-center gap-2">
              <Phone size={15} /> {site.contact.phone}
            </li>
            <li className="flex items-center gap-2">
              <Mail size={15} /> {site.contact.email}
            </li>
            <li className="flex items-center gap-2">
              <MapPin size={15} /> {site.contact.address}
            </li>
          </ul>
          <div className="mt-5 flex gap-4 text-sm">
            <a href={site.social.facebook} className="hover:text-white" rel="noopener noreferrer" target="_blank">
              Facebook
            </a>
            <a href={site.social.instagram} className="hover:text-white" rel="noopener noreferrer" target="_blank">
              Instagram
            </a>
            <a href={site.social.linkedin} className="hover:text-white" rel="noopener noreferrer" target="_blank">
              LinkedIn
            </a>
          </div>
        </div>
      </Container>
      <div className="border-t border-white/10 py-5 text-center text-xs text-sand/60">
        © {new Date().getFullYear()} {site.name}. All rights reserved.
      </div>
    </footer>
  );
}
