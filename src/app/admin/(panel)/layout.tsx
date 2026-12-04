import type { Metadata } from "next";
import Link from "next/link";
import { Image as ImageIcon, Inbox, LayoutDashboard, List, LogOut, Tags } from "lucide-react";
import { site } from "@/config/site";
import { requireAdmin } from "@/lib/auth";
import { logout } from "@/lib/actions/auth";

export const metadata: Metadata = { title: { default: "Admin", template: "%s | Admin" }, robots: { index: false, follow: false } };

const links = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/venues", label: "Listings", icon: List },
  { href: "/admin/covers", label: "Site covers", icon: ImageIcon },
  { href: "/admin/enquiries", label: "Enquiries", icon: Inbox },
  { href: "/admin/taxonomy", label: "Categories & towns", icon: Tags },
];

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireAdmin();
  return (
    <div className="min-h-screen md:grid md:grid-cols-[230px_1fr]">
      <aside className="border-b border-line bg-forest-dark text-sand md:min-h-screen md:border-b-0">
        <div className="flex items-center justify-between px-5 py-4 md:block">
          <Link href="/admin" className="font-display text-xl text-white">{site.name}</Link>
          <p className="hidden text-xs text-sand/60 md:mt-1 md:block md:truncate">{user.email}</p>
        </div>
        <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:pb-0">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="flex items-center gap-2.5 whitespace-nowrap rounded-sm px-3 py-2.5 text-sm hover:bg-white/10">
              <l.icon size={16} /> {l.label}
            </Link>
          ))}
          <Link href="/" target="_blank" className="flex items-center gap-2.5 whitespace-nowrap rounded-sm px-3 py-2.5 text-sm text-sand/70 hover:bg-white/10">
            View public site ↗
          </Link>
          <form action={logout} className="md:mt-4">
            <button type="submit" className="flex w-full items-center gap-2.5 whitespace-nowrap rounded-sm px-3 py-2.5 text-sm hover:bg-white/10">
              <LogOut size={16} /> Sign out
            </button>
          </form>
        </nav>
      </aside>
      <main className="min-w-0 p-5 sm:p-8">{children}</main>
    </div>
  );
}
