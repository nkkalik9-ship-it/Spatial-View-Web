"use client";

import { useEffect, useState } from "react";
import { Download, Share, WifiOff, X } from "lucide-react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const DISMISS_KEY = "placeview:pwa-install-dismissed";

export function PwaSupport() {
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [showIosTip, setShowIosTip] = useState(false);
  const [dismissed, setDismissed] = useState(true);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    // 1. Register service worker
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .catch(() => {});
    }

    // 2. Track online/offline state
    setOffline(!navigator.onLine);
    const onOnline = () => setOffline(false);
    const onOffline = () => setOffline(true);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    // 3. Install prompt logic (skip if already installed or dismissed)
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      ("standalone" in window.navigator && Boolean((window.navigator as { standalone?: boolean }).standalone));

    let wasDismissed = false;
    try {
      wasDismissed = window.localStorage.getItem(DISMISS_KEY) === "1";
    } catch {
      wasDismissed = false;
    }

    if (!isStandalone && !wasDismissed) {
      setDismissed(false);
      const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent) && !("MSStream" in window);
      if (isIos) setShowIosTip(true);
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
      if (!wasDismissed && !isStandalone) setDismissed(false);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);

    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
    };
  }, []);

  function dismissPrompt() {
    setDismissed(true);
    setShowIosTip(false);
    setInstallEvent(null);
    try {
      window.localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Ignore storage errors
    }
  }

  async function handleInstall() {
    if (!installEvent) return;
    await installEvent.prompt();
    const { outcome } = await installEvent.userChoice;
    if (outcome === "accepted") {
      dismissPrompt();
    } else {
      setInstallEvent(null);
    }
  }

  return (
    <>
      {offline && (
        <div
          role="status"
          className="fixed bottom-4 left-4 z-50 inline-flex items-center gap-2 rounded-full bg-[#28282B] px-3.5 py-2 text-xs font-bold text-white shadow-lg"
        >
          <WifiOff size={14} className="text-[#1DB954]" /> Offline mode
        </div>
      )}

      {!dismissed && (installEvent || showIosTip) && (
        <div className="safe-bottom fixed inset-x-0 bottom-0 z-40 px-4 pb-4 sm:left-auto sm:right-4 sm:max-w-sm">
          <div className="animate-sheet-up flex items-center gap-3 rounded-2xl border border-[#E5E7EB] bg-white p-3.5 shadow-xl">
            <img
              src="/icons/icon-192x192.png"
              alt="Placeview app icon"
              width={44}
              height={44}
              className="h-11 w-11 shrink-0 rounded-[10px]"
            />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-[#28282B]">Install Placeview</p>
              {installEvent ? (
                <p className="text-[11px] text-[#6B7280]">Quick access to 360° tours from your home screen.</p>
              ) : (
                <p className="text-[11px] text-[#6B7280]">
                  Tap <Share size={11} className="inline align-text-bottom text-[#28282B]" /> then{" "}
                  <strong className="font-semibold text-[#28282B]">Add to Home Screen</strong>.
                </p>
              )}
            </div>

            {installEvent && (
              <button
                type="button"
                onClick={handleInstall}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-[10px] bg-[#1DB954] px-3.5 text-xs font-bold text-white transition-all duration-100 hover:bg-[#18A34A] active:scale-[0.97]"
              >
                <Download size={14} /> Install
              </button>
            )}

            <button
              type="button"
              onClick={dismissPrompt}
              aria-label="Dismiss install prompt"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] text-[#6B7280] transition-all duration-100 hover:bg-[#F3F4F6] hover:text-[#28282B] active:scale-[0.97]"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
