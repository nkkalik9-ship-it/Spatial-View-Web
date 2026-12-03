"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X, Plus, Glasses, Compass } from "lucide-react";

export function MobileNav({ items }: { items: readonly { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false);

  // Prevent background scrolling when mobile menu drawer is open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="relative z-50 flex h-11 w-11 items-center justify-center rounded-[10px] border border-white/10 bg-white/5 text-white transition-transform duration-100 active:scale-[0.92]"
      >
        {open ? <X size={22} /> : <Menu size={22} />}
      </button>

      {open && (
        <div className="fixed inset-0 z-40 flex flex-col bg-[#28282B] text-white animate-sheet-up">
          {/* Header Spacer */}
          <div className="h-16 shrink-0 border-b border-white/10" />

          {/* Nav List */}
          <div className="flex-1 overflow-y-auto px-6 py-6">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF]">Navigation</p>
            <ul className="mt-3 space-y-1">
              {items.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between rounded-[10px] px-3 py-3.5 text-base font-semibold text-white/90 transition-colors hover:bg-white/10 active:bg-white/15 active:scale-[0.98]"
                  >
                    <span>{item.label}</span>
                    <Compass size={16} className="text-[#9CA3AF]" />
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/discover?tour=1"
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between rounded-[10px] px-3 py-3.5 text-base font-semibold text-[#1DB954] transition-colors hover:bg-white/10 active:scale-[0.98] active:bg-white/15"
                >
                  <span className="flex items-center gap-2">
                    <Glasses size={18} /> 360° Virtual Tours
                  </span>
                  <span className="rounded-full bg-[#1DB954]/20 px-2 py-0.5 text-[10px] font-bold text-[#1DB954]">
                    VR
                  </span>
                </Link>
              </li>
            </ul>

            {/* Quick Action */}
            <div className="mt-8 border-t border-white/10 pt-6">
              <Link
                href="/services/quote"
                onClick={() => setOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1DB954] py-3.5 text-center text-sm font-bold text-white shadow-sm transition-all duration-100 active:scale-[0.97] active:bg-[#18A34A] safe-bottom"
              >
                <Plus size={16} /> Request Virtual Tour Quote
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
