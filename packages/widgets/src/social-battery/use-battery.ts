"use client";

import { useCallback, useEffect, useRef, useState } from "react";

function bucketKey(period: "daily" | "persist"): string {
  if (period === "persist") return "all";
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

interface Stored {
  bucket: string;
  level: number;
}

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

/**
 * A persistent 0–100 charge level backed by localStorage.
 *
 * Hydration-safe: the level starts at `initial` on the server and first client
 * paint, then syncs from localStorage in an effect. When the daily bucket rolls
 * over, the stored value is dropped and the level falls back to `initial`.
 */
export function useBatteryLevel(opts: {
  storageKey: string;
  period: "daily" | "persist";
  initial: number;
}) {
  const { storageKey, period, initial } = opts;
  const [level, setLevel] = useState(clamp(initial));
  const [hydrated, setHydrated] = useState(false);
  const initialRef = useRef(clamp(initial));

  const read = useCallback(() => {
    if (typeof window === "undefined") return;
    const bucket = bucketKey(period);
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as Stored;
        if (parsed && parsed.bucket === bucket && typeof parsed.level === "number") {
          setLevel(clamp(parsed.level));
          return;
        }
      }
      setLevel(initialRef.current);
    } catch {
      // localStorage unavailable — stay with in-memory level.
    }
  }, [storageKey, period]);

  useEffect(() => {
    read();
    setHydrated(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === storageKey) read();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [read, storageKey]);

  const persist = useCallback(
    (next: number) => {
      try {
        window.localStorage.setItem(
          storageKey,
          JSON.stringify({ bucket: bucketKey(period), level: next }),
        );
      } catch {
        // ignore write failures
      }
    },
    [storageKey, period],
  );

  const change = useCallback(
    (delta: number) => {
      setLevel((l) => {
        const next = clamp(l + delta);
        persist(next);
        return next;
      });
    },
    [persist],
  );

  const set = useCallback(
    (value: number) => {
      const next = clamp(value);
      setLevel(next);
      persist(next);
    },
    [persist],
  );

  return { level, hydrated, change, set };
}
