"use client";

import { useCallback, useEffect, useState } from "react";

export type GratitudePeriod = "daily" | "weekly" | "persist";

/** ISO-8601 week key, e.g. "2026-W26". */
function isoWeekKey(d: Date): string {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = (date.getUTCDay() + 6) % 7;
  date.setUTCDate(date.getUTCDate() - dayNum + 3);
  const firstThursday = new Date(Date.UTC(date.getUTCFullYear(), 0, 4));
  const week =
    1 +
    Math.round(
      ((date.getTime() - firstThursday.getTime()) / 86400000 - 3 + ((firstThursday.getUTCDay() + 6) % 7)) / 7,
    );
  return `${date.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

/** Bucket identifier for the current period — when it changes, entries reset. */
function bucketKey(period: GratitudePeriod): string {
  const now = new Date();
  if (period === "persist") return "all";
  if (period === "weekly") return isoWeekKey(now);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

interface Stored {
  bucket: string;
  items: string[];
}

const MAX_ITEMS = 12;
const MAX_LEN = 80;

/**
 * A persistent, period-aware list of gratitude entries backed by localStorage.
 *
 * Entries are stored per `storageKey` so multiple embeds on the same origin don't
 * collide. When the period bucket rolls over (a new day / week), the list auto-
 * resets. Hydration-safe: starts empty on the server and first client paint, then
 * syncs from localStorage in an effect.
 */
export function useGratitude(opts: { storageKey: string; period: GratitudePeriod }) {
  const { storageKey, period } = opts;
  const [items, setItems] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const read = useCallback((): string[] => {
    if (typeof window === "undefined") return [];
    const bucket = bucketKey(period);
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as Stored;
      if (parsed && parsed.bucket === bucket && Array.isArray(parsed.items)) {
        return parsed.items.filter((s) => typeof s === "string").slice(0, MAX_ITEMS);
      }
      // new period → reset
      window.localStorage.setItem(storageKey, JSON.stringify({ bucket, items: [] }));
      return [];
    } catch {
      return [];
    }
  }, [storageKey, period]);

  useEffect(() => {
    setItems(read());
    setHydrated(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === storageKey) setItems(read());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [read, storageKey]);

  const persist = useCallback(
    (next: string[]) => {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify({ bucket: bucketKey(period), items: next }));
      } catch {
        /* ignore write failures */
      }
    },
    [storageKey, period],
  );

  const add = useCallback(
    (text: string) => {
      const clean = text.trim().slice(0, MAX_LEN);
      if (!clean) return;
      setItems((prev) => {
        const next = [...prev, clean].slice(-MAX_ITEMS);
        persist(next);
        return next;
      });
    },
    [persist],
  );

  const remove = useCallback(
    (index: number) => {
      setItems((prev) => {
        const next = prev.filter((_, i) => i !== index);
        persist(next);
        return next;
      });
    },
    [persist],
  );

  return { items, hydrated, add, remove, atMax: items.length >= MAX_ITEMS };
}
