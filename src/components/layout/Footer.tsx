import Link from "next/link";
import { Mail, MapPin, Phone, Orbit, Glasses } from "lucide-react";
import { site } from "@/config/site";
import { Container } from "@/components/ui/Container";
import { getCategories } from "@/lib/queries/venues";

export async function Footer() {
  const categories = await getCategories().catch(() => []);
  return (
    <footer className="mt-20 border-t border-[#E5E7EB] bg-[#28282B] text-[#9CA3AF]">
      <Container className="grid gap-10 py-16 md:grid-cols-4">
        <div className="md:col-span-1">
          <Link href="/" className="flex items-center gap-2 text-lg font-bold text-white">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#1DB954] text-white">
              <Orbit size={16} />
            </span>
            <span>{site.name}</span>
          </Link>
          <p className="mt-3 text-xs leading-relaxed text-[#9CA3AF]">{site.description}</p>
          <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-[#1DB954]">
            <Glasses size={15} /> 360° Virtual Reality Platform
          </div>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">Platform</h3>
          <ul className="mt-3 space-y-2 text-xs">
            {site.nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="transition-colors hover:text-white">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">Categories</h3>
          <ul className="mt-3 space-y-2 text-xs">
            {categories.slice(0, 6).map((c) => (
              <li key={c.id}>
                <Link href={`/categories/${c.slug}`} className="transition-colors hover:text-white">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">Contact &amp; Services</h3>
          <ul className="mt-3 space-y-2.5 text-xs">
            <li className="flex items-center gap-2">
              <Phone size={14} className="text-[#1DB954]" /> {site.contact.phone}
            </li>
            <li className="flex items-center gap-2">
              <Mail size={14} className="text-[#1DB954]" /> {site.contact.email}
            </li>
            <li className="flex items-center gap-2">
              <MapPin size={14} className="text-[#1DB954]" /> {site.contact.address}
            </li>
          </ul>
          <div className="mt-4 flex gap-3 text-xs">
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
      <div className="border-t border-white/10 py-5 text-center text-xs text-[#6B7280]">
        © {new Date().getFullYear()} {site.name} 360°. All rights reserved.
      </div>
    </footer>
  );
}
