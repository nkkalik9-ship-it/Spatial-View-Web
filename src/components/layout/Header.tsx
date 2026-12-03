import Link from "next/link";
import { Glasses, Bookmark, Bell, Plus, Orbit } from "lucide-react";
import { site } from "@/config/site";
import { Container } from "@/components/ui/Container";
import { MobileNav } from "./MobileNav";

export function Header() {
  return (
    <header className="sticky top-0 z-50 bg-[#28282B] text-white">
      <Container className="relative flex h-16 items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2 font-display text-xl tracking-tight text-white transition-transform duration-100 hover:opacity-95 active:scale-[0.97]">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1DB954] text-white">
              <Orbit size={18} />
            </span>
            <span>{site.name}</span>
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#1DB954]">
              360°
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav aria-label="Main" className="hidden items-center gap-6 text-sm font-medium text-white/80 lg:flex">
            {site.nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="transition-colors hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Right Action Icons & Add Tour Button */}
        <div className="hidden items-center gap-4 lg:flex">
          <Link
            href="/discover?tour=1"
            className="flex items-center gap-1.5 text-xs font-semibold text-white/80 hover:text-white"
          >
            <Glasses size={16} className="text-[#1DB954]" />
            <span>VR Ready</span>
          </Link>

          <div className="h-4 w-px bg-white/20" />

          <Link
            href="/services/quote"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[10px] bg-[#1DB954] px-4 py-2 text-xs font-bold text-white shadow-sm transition-all duration-100 hover:bg-[#18A34A] active:scale-[0.97]"
          >
            <Plus size={15} /> Add Tour
          </Link>
        </div>

        <MobileNav items={site.nav} />
      </Container>
    </header>
  );
}
