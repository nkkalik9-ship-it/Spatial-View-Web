"use client";

import Link from "next/link";
import { Bookmark } from "lucide-react";
import { useBookmarks } from "@/lib/bookmarks";

export function SavedChip({ active, href }: { active: boolean; href: string }) {
  const { count, hydrated } = useBookmarks();

  return (
    <Link
      href={href}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 font-bold transition-all duration-100 active:scale-[0.97] ${
        active
          ? "bg-[#1DB954] text-white shadow-xs"
          : "border border-[#E5E7EB] bg-white text-[#28282B] hover:bg-[#F3F4F6]"
      }`}
    >
      <Bookmark size={12} className={active ? "fill-white" : "text-[#1DB954]"} />
      <span>Saved</span>
      {hydrated && count > 0 && (
        <span
          className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none ${
            active ? "bg-white/20 text-white" : "bg-[#F3F4F6] text-[#28282B]"
          }`}
        >
          {count}
        </span>
      )}
    </Link>
  );
}
