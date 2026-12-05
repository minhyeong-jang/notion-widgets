"use client";

import { useEffect, useState } from "react";
import { resolveColors } from "@nw/widget-core";
import { WidgetShell } from "../widget-shell";
import { useWidgetColorMode } from "../color-mode-context";
import type { AgeParams } from "./schema";
import { getAgeInfo, getAgeStrings } from "./age";

/** Polar → cartesian, 0° at 12 o'clock, clockwise. */
function polar(cx: number, cy: number, r: number, deg: number) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

export function AgeWidget({ params }: { params: AgeParams }) {
  const mode = useWidgetColorMode();
  const colors = resolveColors(params.accent, mode);

  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const n = new Date();
    const msToMidnight =
      new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1).getTime() - n.getTime();
    const t = setTimeout(() => setNow(new Date()), msToMidnight + 1000);
    return () => clearTimeout(t);
  }, [now]);

  const birth = new Date(`${params.birthDate}T00:00:00`);
  const info = getAgeInfo(birth, now);
  const t = getAgeStrings(params.locale);

  const isNeon = params.style === "neon";
  const accent = `#${colors.accent}`;
  const accentBright = `#${colors.accentBright}`;
  const text = `#${colors.text}`;
  const textDim = `#${colors.textDim}`;
  const textFaint = `#${colors.textFaint}`;
  const track = `#${colors.track}`;

  const trackColor = isNeon ? `${accent}26` : track;
  const glow = isNeon ? `drop-shadow(0 0 6px ${accentBright})` : undefined;
  const mono = isNeon ? "monospace" : undefined;

  const bigNumColor = isNeon ? accentBright : accent;
  const titleColor = isNeon ? accentBright : text;

  const birthdayLine = info.isBirthday ? t.birthdayToday : t.birthdayIn(info.daysToBirthday);

  const labelEl = params.label ? (
    <span
      className="font-semibold uppercase"
      style={{
        color: isNeon ? accentBright : textDim,
        letterSpacing: isNeon ? "2px" : "0.08em",
        fontFamily: mono,
        textShadow: "var(--w-text-shadow)",
        fontSize: 11,
      }}
    >
      {isNeon ? `> ${params.label}` : params.label}
    </span>
  ) : null;

  const birthdayEl = params.showBirthday ? (
    <div
      className="text-[12px] font-medium"
      style={{ color: isNeon ? accent : textDim, opacity: isNeon ? 0.85 : 1, fontFamily: mono }}
    >
      {birthdayLine}
    </div>
  ) : null;

  const totalDaysEl = params.showTotalDays ? (
    <div className="text-[11px]" style={{ color: isNeon ? accent : textFaint, opacity: 0.7, fontFamily: mono }}>
      {t.totalDays(info.totalDays)}
    </div>
  ) : null;

  // ─────────────────────────── BIG ───────────────────────────
  if (params.variant === "big") {
    return (
      <WidgetShell params={params}>
        <div className="flex flex-col items-center text-center" style={{ padding: "8px 20px", gap: 8 }}>
          {labelEl}
          <div className="flex items-baseline" style={{ gap: 8 }}>
            <span
              className="font-bold tabular-nums leading-none"
              style={{ fontSize: 76, color: bigNumColor, textShadow: "var(--w-text-shadow)", fontFamily: mono }}
            >
              {info.years}
            </span>
            <span
              className="font-semibold uppercase"
              style={{ fontSize: 16, color: isNeon ? accent : textDim, letterSpacing: "0.06em", fontFamily: mono }}
            >
              {t.yearsShort}
            </span>
          </div>
          <div
            className="text-sm font-medium tabular-nums"
            style={{ color: isNeon ? accent : textFaint, opacity: isNeon ? 0.8 : 1, fontFamily: mono }}
          >
            {t.monthsDays(info.months, info.days)}
          </div>
          {(params.showBirthday || params.showTotalDays) && (
            <div className="flex flex-col items-center mt-1" style={{ gap: 3 }}>
              {birthdayEl}
              {totalDaysEl}
            </div>
          )}
        </div>
      </WidgetShell>
    );
  }

  // ─────────────────────────── RING ───────────────────────────
  if (params.variant === "ring") {
    const SIZE = 160;
    const STROKE = isNeon ? 8 : 12;
    const r = (SIZE - STROKE) / 2 - 2;
    const cx = SIZE / 2;
    const cy = SIZE / 2;
    const circ = 2 * Math.PI * r;
    const gradId = `age-ring-${params.accent}-${mode}`;

    return (
      <WidgetShell params={params}>
        <div className="flex flex-col items-center" style={{ padding: "0 16px", gap: 8 }}>
          {labelEl}
          <div className="relative" style={{ width: SIZE, height: SIZE }}>
            <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} style={{ overflow: "visible" }}>
              <defs>
                <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={accent} />
                  <stop offset="100%" stopColor={accentBright} />
                </linearGradient>
              </defs>
              <circle cx={cx} cy={cy} r={r} fill="none" stroke={trackColor} strokeWidth={STROKE} />
              <circle
                cx={cx}
                cy={cy}
                r={r}
                fill="none"
                stroke={`url(#${gradId})`}
                strokeWidth={STROKE}
                strokeLinecap="round"
                strokeDasharray={circ}
                strokeDashoffset={circ * (1 - info.yearPct / 100)}
                transform={`rotate(-90 ${cx} ${cy})`}
                style={{ filter: glow, transition: "stroke-dashoffset 0.6s ease" }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div
                className="font-bold tabular-nums leading-none"
                style={{ fontSize: 46, color: bigNumColor, textShadow: "var(--w-text-shadow)", fontFamily: mono }}
              >
                {info.years}
              </div>
              <div
                className="uppercase font-semibold mt-1"
                style={{ fontSize: 11, color: isNeon ? accent : textDim, letterSpacing: "0.08em", fontFamily: mono }}
              >
                {t.yearsShort}
              </div>
            </div>
          </div>
          <div
            className="text-xs font-medium tabular-nums"
            style={{ color: isNeon ? accent : textFaint, opacity: isNeon ? 0.8 : 1, fontFamily: mono }}
          >
            {t.monthsDays(info.months, info.days)}
          </div>
          {birthdayEl}
          {totalDaysEl}
        </div>
      </WidgetShell>
    );
  }

  // ─────────────────────────── STATS ───────────────────────────
  const Stat = ({ value, label }: { value: number; label: string }) => (
    <div className="flex flex-col items-center" style={{ gap: 3 }}>
      <span
        className="font-bold tabular-nums leading-none"
        style={{ fontSize: 34, color: isNeon ? accentBright : text, textShadow: "var(--w-text-shadow)", fontFamily: mono }}
      >
        {value}
      </span>
      <span
        className="uppercase"
        style={{ fontSize: 9.5, letterSpacing: "0.1em", color: isNeon ? accent : textFaint, opacity: isNeon ? 0.8 : 1, fontFamily: mono }}
      >
        {label}
      </span>
    </div>
  );

  const divider = <div style={{ width: 1, height: 34, backgroundColor: isNeon ? `${accent}44` : track }} />;

  return (
    <WidgetShell params={params}>
      <div className="flex flex-col items-center" style={{ padding: "8px 20px", gap: 14 }}>
        {labelEl}
        <div className="flex items-center" style={{ gap: 20 }}>
          <Stat value={info.years} label={t.statYears} />
          {divider}
          <Stat value={info.months} label={t.statMonths} />
          {divider}
          <Stat value={info.days} label={t.statDays} />
        </div>
        {(params.showBirthday || params.showTotalDays) && (
          <div className="flex flex-col items-center" style={{ gap: 3 }}>
            {birthdayEl}
            {totalDaysEl}
          </div>
        )}
      </div>
    </WidgetShell>
  );
}
