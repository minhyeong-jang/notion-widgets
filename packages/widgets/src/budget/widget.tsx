"use client";

import { useEffect, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { resolveColors } from "@nw/widget-core";
import { WidgetShell } from "../widget-shell";
import { useWidgetColorMode } from "../color-mode-context";
import {
  computeBudget,
  formatMoney,
  type BudgetParams,
  type BudgetStats,
} from "./schema";

/* ─── i18n ─── */

interface Strings {
  left: string;
  over: string;
  of: string;
  remaining: string;
  spent: string;
  budget: string;
  perDayLabel: string;
  pace: (days: number, perDay: string) => string;
}

const STRINGS: Record<string, Strings> = {
  en: {
    left: "left",
    over: "over budget",
    of: "of",
    remaining: "Remaining",
    spent: "Spent",
    budget: "Budget",
    perDayLabel: "Per day",
    pace: (d, p) => `${d} ${d === 1 ? "day" : "days"} left · ${p}/day`,
  },
  ko: {
    left: "남음",
    over: "예산 초과",
    of: "/",
    remaining: "남은 예산",
    spent: "지출",
    budget: "예산",
    perDayLabel: "하루 평균",
    pace: (d, p) => `${d}일 남음 · 하루 ${p}`,
  },
  ja: {
    left: "残り",
    over: "予算オーバー",
    of: "/",
    remaining: "残り",
    spent: "支出",
    budget: "予算",
    perDayLabel: "1日あたり",
    pace: (d, p) => `残り${d}日 · 1日 ${p}`,
  },
  zh: {
    left: "剩余",
    over: "超出预算",
    of: "/",
    remaining: "剩余",
    spent: "支出",
    budget: "预算",
    perDayLabel: "每日",
    pace: (d, p) => `剩 ${d} 天 · ${p}/天`,
  },
  de: {
    left: "übrig",
    over: "über Budget",
    of: "von",
    remaining: "Übrig",
    spent: "Ausgegeben",
    budget: "Budget",
    perDayLabel: "Pro Tag",
    pace: (d, p) => `${d} ${d === 1 ? "Tag" : "Tage"} übrig · ${p}/Tag`,
  },
  fr: {
    left: "restant",
    over: "dépassé",
    of: "sur",
    remaining: "Restant",
    spent: "Dépensé",
    budget: "Budget",
    perDayLabel: "Par jour",
    pace: (d, p) => `${d} ${d === 1 ? "jour" : "jours"} · ${p}/jour`,
  },
  es: {
    left: "restante",
    over: "sobre presupuesto",
    of: "de",
    remaining: "Restante",
    spent: "Gastado",
    budget: "Presupuesto",
    perDayLabel: "Por día",
    pace: (d, p) => `${d} ${d === 1 ? "día" : "días"} · ${p}/día`,
  },
};

function getStrings(locale: string): Strings {
  return STRINGS[locale.slice(0, 2)] ?? STRINGS.en;
}

/* ─── palette ─── */

interface Palette {
  accent: string;
  accentBright: string;
  accentDeep: string;
  text: string;
  textDim: string;
  textFaint: string;
  track: string;
  border: string;
  isGlass: boolean;
  isDark: boolean;
}

function stripeFill(p: Palette): string {
  return `repeating-linear-gradient(45deg, ${p.accent} 0 7px, ${p.accentDeep} 7px 14px)`;
}

/** Scale a headline amount down as its string gets longer (big currency values). */
function fitFont(str: string, big: number, mid: number, small: number): string {
  const n = str.length;
  if (n <= 6) return `${big}rem`;
  if (n <= 9) return `${mid}rem`;
  return `${small}rem`;
}

/* ─── shared header ─── */

function Header({ title, color }: { title: string; color: string }) {
  if (!title) return null;
  return (
    <div
      className="text-[11px] font-semibold uppercase tracking-[0.18em] mb-3 text-center"
      style={{ color, opacity: 0.7 }}
    >
      {title}
    </div>
  );
}

function PaceLine({
  stats,
  p,
  s,
  fmt,
}: {
  stats: BudgetStats;
  p: Palette;
  s: Strings;
  fmt: (n: number) => string;
}) {
  if (stats.daysLeft === null || stats.perDay === null) return null;
  return (
    <div className="text-[11px] mt-1.5 tabular-nums" style={{ color: p.textFaint }}>
      {s.pace(stats.daysLeft, fmt(stats.perDay))}
    </div>
  );
}

/* ─── Bar variant ─── */

function BarVariant({
  stats,
  p,
  s,
  title,
  fmt,
  showPace,
}: {
  stats: BudgetStats;
  p: Palette;
  s: Strings;
  title: string;
  fmt: (n: number) => string;
  showPace: boolean;
}) {
  const pctRounded = Math.round(stats.rawPct);
  const remStr = fmt(Math.abs(stats.remaining));
  return (
    <div className="w-full max-w-[340px] mx-auto px-3">
      <Header title={title} color={p.textDim} />
      <div className="flex items-baseline gap-2 justify-center">
        <span
          className="font-bold tabular-nums leading-none tracking-tight"
          style={{
            fontSize: fitFont(remStr, 2.6, 2.05, 1.6),
            color: stats.over ? p.accentBright : p.accent,
            textShadow: "var(--w-text-shadow)",
          }}
        >
          {remStr}
        </span>
      </div>
      <div className="text-center text-[12px] mt-1.5 font-medium" style={{ color: p.textDim }}>
        {stats.over ? s.over : s.left}
      </div>

      <div
        className="w-full h-2.5 rounded-full mt-4 overflow-hidden"
        style={{ backgroundColor: p.track }}
      >
        <div
          className="h-full rounded-full"
          style={{
            width: `${stats.fillPct}%`,
            background: stats.over ? stripeFill(p) : p.accent,
            boxShadow: `0 0 10px ${p.accent}66`,
            transition: "width .4s ease",
          }}
        />
      </div>

      <div className="flex items-center justify-between mt-2 tabular-nums">
        <span className="text-[12px]" style={{ color: p.textDim }}>
          {fmt(stats.spent)} {s.of} {fmt(stats.budget)}
        </span>
        <span
          className="text-[12px] font-bold"
          style={{ color: stats.over ? p.accentBright : p.accent }}
        >
          {pctRounded}%
        </span>
      </div>

      {showPace && (
        <div className="text-center">
          <PaceLine stats={stats} p={p} s={s} fmt={fmt} />
        </div>
      )}
    </div>
  );
}

/* ─── Ring variant ─── */

function RingVariant({
  stats,
  p,
  s,
  title,
  fmt,
  showPace,
}: {
  stats: BudgetStats;
  p: Palette;
  s: Strings;
  title: string;
  fmt: (n: number) => string;
  showPace: boolean;
}) {
  const SIZE = 150;
  const STROKE = 12;
  const r = (SIZE - STROKE) / 2;
  const C = 2 * Math.PI * r;
  const offset = C * (1 - stats.fillPct / 100);
  const pctRounded = Math.round(stats.rawPct);

  return (
    <div className="flex flex-col items-center px-3">
      <Header title={title} color={p.textDim} />
      <div className="relative" style={{ width: SIZE, height: SIZE }}>
        <svg width={SIZE} height={SIZE} className="block -rotate-90">
          <circle cx={SIZE / 2} cy={SIZE / 2} r={r} fill="none" stroke={p.track} strokeWidth={STROKE} />
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={r}
            fill="none"
            stroke={stats.over ? p.accentBright : p.accent}
            strokeWidth={STROKE}
            strokeDasharray={C}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{
              filter: `drop-shadow(0 0 6px ${p.accent}88)`,
              transition: "stroke-dashoffset .5s ease",
            }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center px-5">
          <span
            className="font-bold tabular-nums leading-none tracking-tight whitespace-nowrap"
            style={{
              fontSize: fitFont(
                stats.over ? `-${fmt(Math.abs(stats.remaining))}` : fmt(stats.remaining),
                1.65,
                1.28,
                1.02,
              ),
              color: stats.over ? p.accentBright : p.accent,
              textShadow: "var(--w-text-shadow)",
            }}
          >
            {stats.over ? `-${fmt(Math.abs(stats.remaining))}` : fmt(stats.remaining)}
          </span>
          <span className="text-[11px] mt-1 font-medium" style={{ color: p.textDim }}>
            {stats.over ? s.over : s.left}
          </span>
          <span className="text-[11px] mt-0.5 font-bold tabular-nums" style={{ color: p.textFaint }}>
            {pctRounded}%
          </span>
        </div>
      </div>
      <div className="text-[12px] mt-3 tabular-nums font-medium" style={{ color: p.textDim }}>
        {fmt(stats.spent)} {s.of} {fmt(stats.budget)}
      </div>
      {showPace && <PaceLine stats={stats} p={p} s={s} fmt={fmt} />}
    </div>
  );
}

/* ─── Stat variant ─── */

function StatTile({
  label,
  value,
  p,
  valueColor,
}: {
  label: string;
  value: string;
  p: Palette;
  valueColor: string;
}) {
  return (
    <div
      className="flex flex-col gap-1 px-3.5 py-3 rounded-xl"
      style={{
        backgroundColor: p.isGlass ? `${p.text}0d` : `${p.text}08`,
        border: `1px solid ${p.border}`,
      }}
    >
      <span
        className="text-[10px] font-semibold uppercase tracking-[0.1em]"
        style={{ color: p.textDim }}
      >
        {label}
      </span>
      <span className="text-[1.15rem] font-bold tabular-nums leading-none" style={{ color: valueColor }}>
        {value}
      </span>
    </div>
  );
}

function StatVariant({
  stats,
  p,
  s,
  title,
  fmt,
  showPace,
}: {
  stats: BudgetStats;
  p: Palette;
  s: Strings;
  title: string;
  fmt: (n: number) => string;
  showPace: boolean;
}) {
  return (
    <div className="w-full max-w-[340px] mx-auto px-3">
      <Header title={title} color={p.textDim} />
      <div className="grid grid-cols-2 gap-2.5">
        <StatTile
          label={s.remaining}
          value={stats.over ? `-${fmt(Math.abs(stats.remaining))}` : fmt(stats.remaining)}
          p={p}
          valueColor={stats.over ? p.accentBright : p.accent}
        />
        <StatTile label={s.spent} value={fmt(stats.spent)} p={p} valueColor={p.text} />
        <StatTile label={s.budget} value={fmt(stats.budget)} p={p} valueColor={p.text} />
        <StatTile
          label={s.perDayLabel}
          value={stats.perDay === null ? "—" : fmt(stats.perDay)}
          p={p}
          valueColor={p.text}
        />
      </div>
      <div
        className="w-full h-2 rounded-full mt-3 overflow-hidden"
        style={{ backgroundColor: p.track }}
      >
        <div
          className="h-full rounded-full"
          style={{
            width: `${stats.fillPct}%`,
            background: stats.over ? stripeFill(p) : p.accent,
          }}
        />
      </div>
      {showPace && stats.daysLeft !== null && (
        <div className="text-center">
          <PaceLine stats={stats} p={p} s={s} fmt={fmt} />
        </div>
      )}
    </div>
  );
}

/* ─── Neon variant (terminal) ─── */

function NeonVariant({
  stats,
  accentColor,
  title,
  s,
  fmt,
  showPace,
}: {
  stats: BudgetStats;
  accentColor: string;
  title: string;
  s: Strings;
  fmt: (n: number) => string;
  showPace: boolean;
}) {
  const WIDTH = 28;
  const glow: CSSProperties = {
    fontFamily: "'Courier New', 'Lucida Console', monospace",
    color: accentColor,
    textShadow: `0 0 8px ${accentColor}, 0 0 18px ${accentColor}55`,
  };
  const topLine = `┌${"─".repeat(WIDTH)}┐`;
  const bottomLine = `└${"─".repeat(WIDTH)}┘`;

  const BAR = 18;
  const filled = Math.round((stats.fillPct / 100) * BAR);
  const bar = "█".repeat(filled) + "░".repeat(BAR - filled);
  const pctRounded = Math.round(stats.rawPct);

  const rows: string[] = [
    `${s.remaining.toLowerCase().padEnd(10)} ${stats.over ? "-" : ""}${fmt(Math.abs(stats.remaining))}`,
    `${s.spent.toLowerCase().padEnd(10)} ${fmt(stats.spent)} ${s.of} ${fmt(stats.budget)}`,
  ];
  if (showPace && stats.daysLeft !== null && stats.perDay !== null) {
    rows.push(`${s.perDayLabel.toLowerCase().slice(0, 10).padEnd(10)} ${fmt(stats.perDay)} · ${stats.daysLeft}d`);
  }

  return (
    <div style={{ ...glow, letterSpacing: "0.04em" }} className="flex flex-col items-center gap-[2px] px-6 py-4">
      <div style={{ fontSize: "0.7rem", opacity: 0.4, whiteSpace: "pre" }}>{topLine}</div>
      <div style={{ fontSize: "0.7rem", letterSpacing: "0.26em", opacity: 0.6, margin: "6px 0 12px" }}>
        {(title || s.budget).toUpperCase()}
      </div>
      <div className="flex items-center gap-3" style={{ fontSize: "0.95rem", marginBottom: 10 }}>
        <span style={{ whiteSpace: "pre", letterSpacing: "0.05em" }}>{`[${bar}]`}</span>
        <span style={{ fontWeight: 700 }}>{pctRounded}%</span>
      </div>
      <div className="flex flex-col gap-1.5 w-full" style={{ maxWidth: "20rem" }}>
        {rows.map((row, i) => (
          <div
            key={i}
            className="tabular-nums"
            style={{
              fontSize: "0.9rem",
              whiteSpace: "pre",
              animation: i === 0 && stats.over ? "bgt-neon-blink 1s steps(1) infinite" : undefined,
            }}
          >
            {`> ${row}`}
          </div>
        ))}
      </div>
      <div style={{ fontSize: "0.7rem", opacity: 0.4, whiteSpace: "pre", marginTop: "12px" }}>{bottomLine}</div>
    </div>
  );
}

/* ─── Main ─── */

// Mid-month fallback so the SSR snapshot has a sensible "days left".
const FALLBACK_NOW = new Date(2026, 0, 15);

export function BudgetWidget({ params }: { params: BudgetParams }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
  }, []);

  const mode = useWidgetColorMode();
  const colors = resolveColors(params.accent, mode);

  const stats = computeBudget(params.spent, params.budget, params.period, now ?? FALLBACK_NOW);
  const s = getStrings(params.locale);
  const title = params.showTitle ? params.title || s.budget : "";
  const fmt = (n: number) => formatMoney(n, params.currency, params.locale);

  const accentColor = `#${colors.accent}`;
  const p: Palette = {
    accent: accentColor,
    accentBright: `#${colors.accentBright}`,
    accentDeep: `#${colors.accentDeep}`,
    text: `#${colors.text}`,
    textDim: `#${colors.textDim}`,
    textFaint: `#${colors.textFaint}`,
    track: `#${colors.track}`,
    border: `#${colors.border}`,
    isGlass: params.style === "glass",
    isDark: mode === "dark",
  };

  let content: ReactNode;
  if (params.style === "neon") {
    content = (
      <NeonVariant
        stats={stats}
        accentColor={accentColor}
        title={title}
        s={s}
        fmt={fmt}
        showPace={params.showPace}
      />
    );
  } else if (params.variant === "ring") {
    content = <RingVariant stats={stats} p={p} s={s} title={title} fmt={fmt} showPace={params.showPace} />;
  } else if (params.variant === "stat") {
    content = <StatVariant stats={stats} p={p} s={s} title={title} fmt={fmt} showPace={params.showPace} />;
  } else {
    content = <BarVariant stats={stats} p={p} s={s} title={title} fmt={fmt} showPace={params.showPace} />;
  }

  return (
    <WidgetShell params={params}>
      <style>{`
        @keyframes bgt-neon-blink {
          0%, 68% { opacity: 1; }
          69%, 100% { opacity: 0.4; }
        }
      `}</style>
      {content}
    </WidgetShell>
  );
}
