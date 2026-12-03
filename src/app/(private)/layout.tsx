import { Lock } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { site } from "@/config/site";

/** Minimal chrome for private links: brand only, so visitors are not pulled into the public directory. */
export default function PrivateLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="border-b border-line bg-ivory">
        <Container className="flex h-14 items-center justify-between">
          <span className="font-display text-xl text-forest">{site.name}</span>
          <span className="inline-flex items-center gap-1.5 text-xs text-muted">
            <Lock size={13} /> Private link
          </span>
        </Container>
      </header>
      <div className="flex-1">{children}</div>
      <footer className="border-t border-line py-8 text-center text-xs text-muted">
        Shared privately by {site.name}. Please do not forward this link without permission.
      </footer>
    </>
  );
}
