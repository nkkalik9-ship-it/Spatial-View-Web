import Link from "next/link";
import { WifiOff, Compass, Bookmark } from "lucide-react";

export const metadata = {
  title: "Offline",
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#F8F9FA] px-6 py-16 text-center">
      <div className="w-full max-w-md rounded-2xl border border-[#E5E7EB] bg-white p-8 shadow-sm">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#28282B] text-[#1DB954]">
          <WifiOff size={26} />
        </span>
        <h1 className="mt-5 font-display text-2xl text-[#28282B]">You&apos;re offline</h1>
        <p className="mt-2 text-sm leading-relaxed text-[#6B7280]">
          Check your internet connection to load new 360° virtual tours. Any pages you&apos;ve already
          opened and your saved places remain available.
        </p>

        <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
          <Link
            href="/discover?saved=1"
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-[10px] bg-[#1DB954] px-4 text-xs font-bold text-white transition-all duration-100 hover:bg-[#18A34A] active:scale-[0.97]"
          >
            <Bookmark size={14} /> Saved Places
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-[10px] border border-[#E5E7EB] bg-white px-4 text-xs font-bold text-[#28282B] transition-all duration-100 hover:bg-[#F3F4F6] active:scale-[0.97]"
          >
            <Compass size={14} /> Home
          </Link>
        </div>
      </div>
    </main>
  );
}
