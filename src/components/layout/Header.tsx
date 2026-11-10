import Link from "next/link";
import { site } from "@/config/site";
import { Container } from "@/components/ui/Container";
import { MobileNav } from "./MobileNav";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ivory/90 backdrop-blur">
      <Container className="flex h-16 items-center justify-between">
        <Link href="/" className="font-display text-2xl text-forest">
          {site.name}
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-7 text-sm text-ink lg:flex">
          {site.nav.map((item) => (
            <Link key={item.href} href={item.href} className="transition-colors hover:text-forest">
              {item.label}
            </Link>
          ))}
        </nav>
        <MobileNav items={site.nav} />
      </Container>
    </header>
  );
}
