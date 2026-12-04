"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "placeview:bookmarks";
const CHANGE_EVENT = "placeview:bookmarks-changed";

function readStoredIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function useBookmarks() {
  const [ids, setIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setIds(readStoredIds());
    setHydrated(true);

    const sync = () => setIds(readStoredIds());
    window.addEventListener(CHANGE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CHANGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const toggle = useCallback((venueId: string) => {
    const current = readStoredIds();
    const next = current.includes(venueId)
      ? current.filter((id) => id !== venueId)
      : [venueId, ...current];
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(CHANGE_EVENT));
    } catch {
      // Ignore storage quota / private-browsing write errors
    }
    setIds(next);
  }, []);

  const isSaved = useCallback((venueId: string) => ids.includes(venueId), [ids]);

  return { ids, count: ids.length, hydrated, isSaved, toggle };
}
