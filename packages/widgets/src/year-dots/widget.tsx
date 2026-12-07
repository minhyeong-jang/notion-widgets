"use client";

import { useState, useEffect, useMemo, type CSSProperties } from "react";
import { resolveColors, type ResolvedColors } from "@nw/widget-core";
import { WidgetShell } from "../widget-shell";
import { useWidgetColorMode } from "../color-mode-context";
import type { YearDotsParams } from "./schema";

const DAY_MS = 24 * 60 * 60 * 1000;

type CellState = "past" | "current" | "future";

interface Cell {
  state: CellState;
  label?: string; // used by the "months" variant
}

interface YearInfo {
  year: number;
  totalDays: number;
  dayOfYear: number; // 1..totalDays (today included)
  daysLeft: number;
  percent: number; // time-based, 0..100
  totalWeeks: number;
  currentWeek: number; // 1..totalWeeks
  currentMonth: number; // 0..11
  monthLabels: string[];
}

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function buildYear(now: Date, locale: string): YearInfo {
  const year = now.getFullYear();
  const yearStart = new Date(year, 0, 1);
  const nextYearStart = new Date(year + 1, 0, 1);
  const totalDays = Math.round(
    (nextYearStart.getTime() - yearStart.getTime()) / DAY_MS,
  );

  const today = startOfDay(now);
  const dayOfYear =
    Math.round((today.getTime() - yearStart.getTime()) / DAY_MS) + 1;

  const elapsedMs = now.getTime() - yearStart.getTime();
  const percent = Math.min(
    100,
    Math.max(0, Math.round((elapsedMs / (totalDays * DAY_MS)) * 100)),
  );

  const totalWeeks = Math.ceil(totalDays / 7);
  const currentWeek = Math.ceil(dayOfYear / 7);

  const monthFmt = new Intl.DateTimeFormat(locale, { month: "short" });
  const monthLabels = Array.from({ length: 12 }, (_, m) =>
    monthFmt.format(new Date(year, m, 1)),
  );

  return {
    year,
    totalDays,
    dayOfYear,
    daysLeft: totalDays - dayOfYear,
    percent,
    totalWeeks,
    currentWeek,
    currentMonth: now.getMonth(),
    monthLabels,
  };
}

function buildCells(info: YearInfo, variant: YearDotsParams["variant"]): Cell[] {
  if (variant === "weeks") {
    return Array.from({ length: info.totalWeeks }, (_, i) => {
      const w = i + 1;
      return {
        state:
          w < info.currentWeek
            ? "past"
            : w === info.currentWeek
              ? "current"
              : "future",
      };
    });
  }
  if (variant === "months") {
    return info.monthLabels.map((label, m) => ({
      label,
      state:
        m < info.currentMonth
          ? "past"
          : m === info.currentMonth
            ? "current"
            : "future",
    }));
  }
  // days
  return Array.from({ length: info.totalDays }, (_, i) => {
    const d = i + 1;
    return {
      state:
        d < info.dayOfYear
          ? "past"
          : d === info.dayOfYear
            ? "current"
            : "future",
    };
  });
}

/* ── Dot colour resolution (theme-pure) ──────────────────────── */
function dotStyle(
  state: CellState,
  colors: ResolvedColors,
  shape: YearDotsParams["shape"],
  neon: boolean,
  bgHex: string,
): CSSProperties {
  const radius = shape === "circle" ? "50%" : "22%";
  const accent = `#${colors.accent}`;
  const accentBright = `#${colors.accentBright}`;
  const track = `#${colors.track}`;

  const base: CSSProperties = {
    width: "100%",
    aspectRatio: "1 / 1",
    borderRadius: radius,
    transition: "background-color .3s ease, box-shadow .3s ease",
  };

  if (neon) {
    if (state === "future") {
      return {
        ...base,
        backgroundColor: "transparent",
        border: `1px solid ${accent}`,
        opacity: 0.22,
      };
    }
    if (state === "current") {
      return {
        ...base,
        backgroundColor: accentBright,
        boxShadow: `0 0 8px ${accentBright}, 0 0 16px ${accentBright}`,
      };
    }
    return {
      ...base,
      backgroundColor: accent,
      boxShadow: `0 0 5px ${accent}`,
      opacity: 0.92,
    };
  }

  if (state === "future") {
    return { ...base, backgroundColor: track };
  }
  if (state === "current") {
    return {
      ...base,
      backgroundColor: accentBright,
      boxShadow: `0 0 0 2px #${bgHex}, 0 0 10px ${accent}`,
    };
  }
  return { ...base, backgroundColor: accent };
}

interface VariantConfig {
  columns: number;
  gap: number;
  maxWidth: number;
}

const VARIANT_CONFIG: Record<YearDotsParams["variant"], VariantConfig> = {
  days: { columns: 21, gap: 4, maxWidth: 320 },
  weeks: { columns: 13, gap: 7, maxWidth: 280 },
  months: { columns: 4, gap: 10, maxWidth: 300 },
};

/* ── Header ───────────────────────────────────────────────────── */
function Header({
  info,
  params,
  colors,
  neon,
}: {
  info: YearInfo;
  params: YearDotsParams;
  colors: ResolvedColors;
  neon?: boolean;
}) {
  const isKo = params.locale.startsWith("ko");
  const text = `#${colors.text}`;
  const textFaint = `#${colors.textFaint}`;
  const accent = `#${colors.accent}`;
  const eyebrow = isKo ? "올해" : "This Year";

  if (neon) {
    return (
      <div
        className="flex items-baseline justify-between w-full"
        style={{ marginBottom: 12, fontFamily: "monospace", color: accent }}
      >
        <span
          style={{
            fontSize: 15,
            fontWeight: 700,
            letterSpacing: "2px",
            textShadow: `0 0 10px ${accent}`,
          }}
        >
          {info.year}
        </span>
        <span
          style={{
            fontSize: 13,
            fontWeight: 700,
            textShadow: `0 0 10px ${accent}`,
          }}
        >
          {info.percent}%
        </span>
      </div>
    );
  }

  return (
    <div
      className="flex items-end justify-between w-full"
      style={{ marginBottom: 14 }}
    >
      <div className="flex flex-col">
        <span
          className="text-[10px] font-medium uppercase tracking-wide"
          style={{ color: textFaint }}
        >
          {eyebrow}
        </span>
        <span
          className="font-bold tabular-nums leading-none"
          style={{ fontSize: 20, color: text, textShadow: "var(--w-text-shadow)" }}
        >
          {info.year}
        </span>
      </div>
      <span
        className="font-bold tabular-nums leading-none"
        style={{ fontSize: 24, color: accent, textShadow: "var(--w-text-shadow)" }}
      >
        {info.percent}
        <span style={{ fontSize: 14 }}>%</span>
      </span>
    </div>
  );
}

/* ── Footer label ─────────────────────────────────────────────── */
function Footer({
  info,
  params,
  colors,
  neon,
}: {
  info: YearInfo;
  params: YearDotsParams;
  colors: ResolvedColors;
  neon?: boolean;
}) {
  const isKo = params.locale.startsWith("ko");
  const textDim = `#${colors.textDim}`;
  const textFaint = `#${colors.textFaint}`;
  const accent = `#${colors.accent}`;

  const left = isKo
    ? `${info.dayOfYear}일째 / ${info.totalDays}일`
    : `Day ${info.dayOfYear} of ${info.totalDays}`;
  const right = isKo
    ? `${info.daysLeft}일 남음`
    : `${info.daysLeft} days left`;

  if (neon) {
    return (
      <div
        className="flex items-baseline justify-between w-full"
        style={{
          marginTop: 12,
          fontFamily: "monospace",
          fontSize: 10,
          color: accent,
          opacity: 0.75,
          letterSpacing: "0.5px",
        }}
      >
        <span>{left.toUpperCase()}</span>
        <span>{right.toUpperCase()}</span>
      </div>
    );
  }

  return (
    <div
      className="flex items-baseline justify-between w-full"
      style={{ marginTop: 14 }}
    >
      <span className="text-[11px] font-medium tabular-nums" style={{ color: textFaint }}>
        {left}
      </span>
      <span className="text-[11px] font-semibold tabular-nums" style={{ color: textDim }}>
        {right}
      </span>
    </div>
  );
}

/* ── Months variant (labelled blocks) ─────────────────────────── */
function MonthsGrid({
  cells,
  params,
  colors,
  neon,
  bgHex,
}: {
  cells: Cell[];
  params: YearDotsParams;
  colors: ResolvedColors;
  neon: boolean;
  bgHex: string;
}) {
  const cfg = VARIANT_CONFIG.months;
  const radius = params.shape === "circle" ? "50%" : "14%";

  return (
    <div
      className="grid w-full"
      style={{
        gridTemplateColumns: `repeat(${cfg.columns}, 1fr)`,
        gap: cfg.gap,
        maxWidth: cfg.maxWidth,
      }}
    >
      {cells.map((cell, i) => {
        const base = dotStyle(cell.state, colors, params.shape, neon, bgHex);
        // Determine readable label colour per state.
        let labelColor: string;
        if (neon) {
          labelColor =
            cell.state === "future"
              ? `#${colors.accent}`
              : cell.state === "current"
                ? `#${colors.btnText}`
                : `#${colors.btnText}`;
        } else if (cell.state === "future") {
          labelColor = `#${colors.textFaint}`;
        } else {
          labelColor = `#${colors.btnText}`;
        }
        return (
          <div
            key={i}
            className="flex items-center justify-center"
            style={{
              ...base,
              aspectRatio: "1.35 / 1",
              borderRadius: radius,
              fontSize: 11,
              fontWeight: cell.state === "current" ? 700 : 600,
              fontFamily: neon ? "monospace" : "inherit",
              color: labelColor,
              opacity: neon && cell.state === "future" ? 0.5 : (base.opacity as number) ?? 1,
              textShadow:
                neon && cell.state !== "future"
                  ? "0 0 6px rgba(0,0,0,0.3)"
                  : "none",
            }}
          >
            {cell.label}
          </div>
        );
      })}
    </div>
  );
}

/* ── Dot grid (days / weeks) ──────────────────────────────────── */
function DotGrid({
  cells,
  params,
  colors,
  neon,
  bgHex,
}: {
  cells: Cell[];
  params: YearDotsParams;
  colors: ResolvedColors;
  neon: boolean;
  bgHex: string;
}) {
  const cfg = VARIANT_CONFIG[params.variant];
  return (
    <div
      className="grid w-full mx-auto"
      style={{
        gridTemplateColumns: `repeat(${cfg.columns}, 1fr)`,
        gap: cfg.gap,
        maxWidth: cfg.maxWidth,
      }}
    >
      {cells.map((cell, i) => (
        <div key={i} style={dotStyle(cell.state, colors, params.shape, neon, bgHex)} />
      ))}
    </div>
  );
}

export function YearDotsWidget({ params }: { params: YearDotsParams }) {
  const [now, setNow] = useState(() => new Date());
  const mode = useWidgetColorMode();
  const colors = resolveColors(params.accent, mode);
  const neon = params.style === "neon";
  // Ring halo around "today" reads against the page background.
  const bgHex = neon ? colors.bg : mode === "dark" ? colors.surface2 : "ffffff";

  const info = useMemo(() => buildYear(now, params.locale), [now, params.locale]);
  const cells = useMemo(
    () => buildCells(info, params.variant),
    [info, params.variant],
  );

  useEffect(() => {
    // Refresh shortly after the next midnight so "today" stays correct.
    const n = new Date();
    const msUntilMidnight =
      new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1).getTime() -
      n.getTime();
    const timeout = setTimeout(() => setNow(new Date()), msUntilMidnight + 1000);
    return () => clearTimeout(timeout);
  }, [now]);

  return (
    <WidgetShell params={params}>
      <div className="flex flex-col items-center w-full mx-auto px-1" style={{ maxWidth: 340 }}>
        {params.showHeader && (
          <Header info={info} params={params} colors={colors} neon={neon} />
        )}
        {params.variant === "months" ? (
          <MonthsGrid cells={cells} params={params} colors={colors} neon={neon} bgHex={bgHex} />
        ) : (
          <DotGrid cells={cells} params={params} colors={colors} neon={neon} bgHex={bgHex} />
        )}
        {params.showLabel && (
          <Footer info={info} params={params} colors={colors} neon={neon} />
        )}
      </div>
    </WidgetShell>
  );
}
