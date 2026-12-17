"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { resolveColors, type ResolvedColors } from "@nw/widget-core";
import { WidgetShell } from "../widget-shell";
import { useWidgetColorMode } from "../color-mode-context";
import { seedPattern } from "./patterns";
import type { PixelArtParams } from "./schema";

/* ─── Localized strings ─────────────────────────────────────────── */

const STRINGS: Record<
  string,
  { clear: string; hint: string }
> = {
  en: { clear: "Clear", hint: "Tap to paint" },
  ko: { clear: "지우기", hint: "탭해서 그리기" },
  ja: { clear: "クリア", hint: "タップで描く" },
  zh: { clear: "清除", hint: "点击绘制" },
  de: { clear: "Leeren", hint: "Zum Malen tippen" },
  fr: { clear: "Effacer", hint: "Touchez pour peindre" },
  es: { clear: "Borrar", hint: "Toca para pintar" },
};

/* ─── Persistent canvas state (hydration-safe) ──────────────────── */

function usePixelCanvas(storageKey: string, seed: number[]) {
  // Start from the deterministic seed (identical on server + first client
  // paint), then sync from localStorage in an effect to avoid hydration drift.
  const [cells, setCells] = useState<number[]>(seed);
  const [hydrated, setHydrated] = useState(false);

  // Re-seed when the seed signature changes (size / pattern param change),
  // but only before hydration has pulled a saved canvas.
  useEffect(() => {
    setCells(seed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed.length]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as number[];
        if (Array.isArray(parsed) && parsed.length === seed.length) {
          setCells(parsed.map((v) => (typeof v === "number" ? v : 0)));
        }
      }
    } catch {
      // localStorage unavailable — keep in-memory seed.
    }
    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey, seed.length]);

  const persist = useCallback(
    (next: number[]) => {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // ignore write failures
      }
    },
    [storageKey],
  );

  const paintCell = useCallback(
    (index: number, nextLevel: (cur: number) => number) => {
      setCells((prev) => {
        const next = prev.slice();
        next[index] = nextLevel(prev[index] ?? 0);
        persist(next);
        return next;
      });
    },
    [persist],
  );

  const clear = useCallback(() => {
    setCells((prev) => {
      const next = new Array(prev.length).fill(0);
      persist(next);
      return next;
    });
  }, [persist]);

  return { cells, hydrated, paintCell, clear };
}

/* ─── Cell color resolution ─────────────────────────────────────── */

function cellColor(
  level: number,
  toggle: boolean,
  colors: ResolvedColors,
): string | undefined {
  if (level <= 0) return undefined;
  if (toggle) return `#${colors.accent}`;
  switch (level) {
    case 1:
      return `#${colors.accentDim}`;
    case 2:
      return `#${colors.accent}`;
    default:
      return `#${colors.accentBright}`;
  }
}

/* ─── Widget ────────────────────────────────────────────────────── */

export function PixelArtWidget({ params }: { params: PixelArtParams }) {
  const mode = useWidgetColorMode();
  const colors = resolveColors(params.accent, mode);
  const isNeon = params.style === "neon";
  const isDot = params.variant === "dot";
  const toggle = params.paint === "toggle";
  const n = parseInt(params.size, 10);
  const lang = params.locale.slice(0, 2);
  const t = STRINGS[lang] ?? STRINGS.en;

  const seed = useMemo(() => seedPattern(params.pattern, n), [params.pattern, n]);
  const storageKey = `nw:pixel-art:${(params.label || "canvas").trim().toLowerCase()}:${n}`;
  const { cells, hydrated, paintCell, clear } = usePixelCanvas(storageKey, seed);

  const emptyColor = isNeon ? `${`#${colors.accent}`}1f` : `#${colors.track}`;
  const cellRadius = isDot ? "50%" : n >= 16 ? 2 : 3;
  const gap = isDot ? 4 : 3;
  const CANVAS = 268;

  const onCell = useCallback(
    (i: number) => {
      if (!hydrated) return;
      paintCell(i, (cur) => {
        if (toggle) return cur > 0 ? 0 : 2;
        return (cur + 1) % 4;
      });
    },
    [hydrated, paintCell, toggle],
  );

  const accent = `#${colors.accent}`;
  const text = `#${colors.text}`;
  const textDim = `#${colors.textDim}`;
  const textFaint = `#${colors.textFaint}`;

  const grid = (
    <div
      role="grid"
      aria-label="Pixel canvas"
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${n}, 1fr)`,
        gap,
        width: CANVAS,
        maxWidth: "100%",
        aspectRatio: "1 / 1",
      }}
    >
      {cells.map((level, i) => {
        const fill = cellColor(level, toggle, colors);
        const filled = !!fill;
        return (
          <button
            key={i}
            type="button"
            aria-label={`cell ${i + 1}`}
            onClick={() => onCell(i)}
            className="nw-px-cell"
            style={{
              width: "100%",
              aspectRatio: "1 / 1",
              padding: 0,
              border: "none",
              borderRadius: cellRadius,
              backgroundColor: filled ? fill : emptyColor,
              boxShadow:
                filled && isNeon ? `0 0 6px ${fill}, 0 0 2px ${fill}` : "none",
              cursor: hydrated ? "pointer" : "default",
              transition: "background-color .12s ease, transform .1s ease",
            }}
          />
        );
      })}
    </div>
  );

  return (
    <WidgetShell params={params}>
      <style>{`
        .nw-px-cell:hover { transform: scale(1.12); z-index: 1; }
        .nw-px-cell:active { transform: scale(0.92); }
        .nw-px-clear { cursor: pointer; transition: opacity .15s ease, filter .15s ease; }
        .nw-px-clear:hover { opacity: 1 !important; filter: brightness(1.08); }
      `}</style>
      <div className="flex flex-col items-center" style={{ gap: 14 }}>
        {params.showLabel && (
          <div className="flex items-center justify-between w-full" style={{ maxWidth: CANVAS }}>
            <span
              className="text-sm font-semibold"
              style={{
                color: isNeon ? `#${colors.accentBright}` : text,
                textShadow: "var(--w-text-shadow)",
                fontFamily: isNeon ? "monospace" : undefined,
                letterSpacing: isNeon ? "1px" : undefined,
              }}
            >
              {isNeon ? `> ${params.label}` : params.label}
            </span>
            <span
              className="text-[11px] font-medium"
              style={{
                color: isNeon ? accent : textFaint,
                opacity: isNeon ? 0.7 : 1,
                fontFamily: isNeon ? "monospace" : undefined,
              }}
            >
              {t.hint}
            </span>
          </div>
        )}

        {grid}

        <button
          type="button"
          onClick={clear}
          disabled={!hydrated}
          className="nw-px-clear text-xs font-medium"
          style={{
            background: "transparent",
            border: "none",
            color: isNeon ? accent : textDim,
            opacity: 0.75,
            padding: "4px 8px",
            fontFamily: isNeon ? "monospace" : undefined,
            letterSpacing: isNeon ? "1px" : undefined,
          }}
        >
          {t.clear}
        </button>
      </div>
    </WidgetShell>
  );
}
