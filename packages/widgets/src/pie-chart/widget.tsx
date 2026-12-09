"use client";

import type { CSSProperties } from "react";
import { resolveColors } from "@nw/widget-core";
import { WidgetShell } from "../widget-shell";
import { useWidgetColorMode } from "../color-mode-context";
import type { PieChartParams } from "./schema";
import { getSample, parseSlices, type Slice } from "./data";
import { buildRamp, hexToRgba } from "./colors";

/* ─── geometry ─── */

function polar(cx: number, cy: number, r: number, angleDeg: number) {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}

/** Annular sector (ri = 0 ⇒ solid wedge). */
function sectorPath(
  cx: number,
  cy: number,
  rOuter: number,
  rInner: number,
  startDeg: number,
  endDeg: number,
): string {
  const large = endDeg - startDeg > 180 ? 1 : 0;
  const po0 = polar(cx, cy, rOuter, startDeg);
  const po1 = polar(cx, cy, rOuter, endDeg);
  const f = (n: number) => n.toFixed(2);
  if (rInner <= 0.01) {
    return `M${f(cx)},${f(cy)} L${f(po0.x)},${f(po0.y)} A${f(rOuter)},${f(rOuter)} 0 ${large} 1 ${f(po1.x)},${f(po1.y)} Z`;
  }
  const pi1 = polar(cx, cy, rInner, endDeg);
  const pi0 = polar(cx, cy, rInner, startDeg);
  return [
    `M${f(po0.x)},${f(po0.y)}`,
    `A${f(rOuter)},${f(rOuter)} 0 ${large} 1 ${f(po1.x)},${f(po1.y)}`,
    `L${f(pi1.x)},${f(pi1.y)}`,
    `A${f(rInner)},${f(rInner)} 0 ${large} 0 ${f(pi0.x)},${f(pi0.y)}`,
    "Z",
  ].join(" ");
}

/* ─── context ─── */

interface Ctx {
  colorsRamp: string[];
  sep: string;
  text: string;
  textDim: string;
  textFaint: string;
  accent: string;
  isNeon: boolean;
  total: number;
}

/* ─── chart ─── */

function Chart({
  slices,
  ctx,
  variant,
}: {
  slices: Slice[];
  ctx: Ctx;
  variant: "donut" | "pie" | "half";
}) {
  const SIZE = 200;
  const cx = SIZE / 2;
  const half = variant === "half";
  // For the half gauge, keep the whole semicircle inside the viewBox (flat
  // side near the bottom) so nothing overflows onto the legend below.
  const cy = half ? SIZE * 0.49 : SIZE / 2;
  const rOuter = half ? SIZE * 0.45 : SIZE * 0.44;
  const rInner = variant === "pie" ? 0 : half ? rOuter * 0.58 : rOuter * 0.6;
  const sweep = half ? 180 : 360;
  const start = half ? 270 : 0;
  const total = ctx.total;

  const gapDeg = slices.length > 1 ? 2 : 0;
  let cursor = start;
  const single = slices.length === 1;

  const glow: CSSProperties = ctx.isNeon
    ? { filter: `drop-shadow(0 0 6px ${hexToRgba(ctx.colorsRamp[0], 0.55)})` }
    : {};

  const vbH = half ? SIZE * 0.52 : SIZE;

  return (
    <svg
      viewBox={`0 0 ${SIZE} ${vbH}`}
      style={{ width: "100%", height: "auto", display: "block", overflow: "visible", ...glow }}
      role="img"
    >
      {slices.map((s, i) => {
        const frac = total > 0 ? s.value / total : 0;
        const span = frac * sweep;
        const a0 = cursor + (single ? 0 : gapDeg / 2);
        const a1 = cursor + span - (single ? 0 : gapDeg / 2);
        cursor += span;
        const color = ctx.colorsRamp[i];

        // Full ring / full circle (single slice) can't be drawn as one arc.
        if (single && !half) {
          return (
            <g key={i}>
              <circle cx={cx} cy={cy} r={rOuter} fill={color} />
              {rInner > 0 && <circle cx={cx} cy={cy} r={rInner} fill={ctx.sep} />}
            </g>
          );
        }
        return (
          <path
            key={i}
            d={sectorPath(cx, cy, rOuter, rInner, a0, Math.max(a0 + 0.1, a1))}
            fill={color}
            stroke={ctx.sep}
            strokeWidth={gapDeg > 0 && rInner > 0 ? 0 : 1}
            strokeLinejoin="round"
          />
        );
      })}

      {/* center total for donut / half */}
      {variant !== "pie" && (
        <>
          <text
            x={cx}
            y={half ? cy - rInner * 0.52 : cy - 4}
            textAnchor="middle"
            dominantBaseline="middle"
            style={{
              fontSize: half ? 30 : 34,
              fontWeight: 800,
              fill: ctx.text,
              filter: ctx.isNeon ? `drop-shadow(0 0 8px ${hexToRgba(ctx.accent, 0.7)})` : undefined,
            }}
          >
            {formatTotal(total)}
          </text>
          {!half && (
            <text
              x={cx}
              y={cy + 20}
              textAnchor="middle"
              dominantBaseline="middle"
              style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.12em", fill: ctx.textFaint }}
            >
              TOTAL
            </text>
          )}
        </>
      )}
    </svg>
  );
}

function formatTotal(n: number): string {
  if (Number.isInteger(n)) return String(n);
  return n.toFixed(1);
}

/* ─── legend ─── */

function Legend({
  slices,
  ctx,
  showPercent,
}: {
  slices: Slice[];
  ctx: Ctx;
  showPercent: boolean;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 7, minWidth: 0 }}>
      {slices.map((s, i) => {
        const pct = ctx.total > 0 ? (s.value / ctx.total) * 100 : 0;
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: 3,
                background: ctx.colorsRamp[i],
                flexShrink: 0,
                boxShadow: ctx.isNeon ? `0 0 6px ${hexToRgba(ctx.colorsRamp[i], 0.8)}` : undefined,
              }}
            />
            <span
              style={{
                fontSize: 12.5,
                color: ctx.textDim,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                flex: 1,
                minWidth: 0,
              }}
            >
              {s.label}
            </span>
            <span
              style={{
                fontSize: 12.5,
                fontWeight: 700,
                color: ctx.text,
                flexShrink: 0,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {showPercent ? `${Math.round(pct)}%` : formatTotal(s.value)}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/* ─── empty ─── */

function EmptyState({ color, text }: { color: string; text: string }) {
  return (
    <div className="flex flex-col items-center gap-2 px-8 text-center">
      <span className="text-3xl" style={{ color, opacity: 0.5 }}>
        ◔
      </span>
      <span className="text-sm" style={{ color: text }}>
        Add some data
      </span>
    </div>
  );
}

/* ─── main ─── */

export function PieChartWidget({ params }: { params: PieChartParams }) {
  const mode = useWidgetColorMode();
  const colors = resolveColors(params.accent, mode);
  const isNeon = params.style === "neon";

  const sample = getSample(params.locale);
  const slices = parseSlices(params.data, sample.data);
  const title = params.title.trim() ? params.title : params.data.trim() ? "" : sample.title;
  const total = slices.reduce((sum, s) => sum + s.value, 0);

  // Accent-derived monochromatic ramp (never hardcoded hues).
  const rampStops = isNeon
    ? [`#${colors.accentBright}`, `#${colors.accent}`, `#${colors.accentDeep}`]
    : [`#${colors.accentBright}`, `#${colors.accent}`, `#${colors.accentDeep}`, `#${colors.accentDim}`];
  const colorsRamp = buildRamp(rampStops, Math.max(slices.length, 1));

  const sep =
    params.style === "glass" || isNeon
      ? mode === "dark"
        ? hexToRgba("#000000", 0.25)
        : hexToRgba("#ffffff", 0.6)
      : `#${colors.bg}`;

  const ctx: Ctx = {
    colorsRamp,
    sep,
    text: `#${colors.text}`,
    textDim: `#${colors.textDim}`,
    textFaint: `#${colors.textFaint}`,
    accent: `#${colors.accent}`,
    isNeon,
    total,
  };

  let content: React.ReactNode;
  if (slices.length === 0) {
    content = <EmptyState color={ctx.accent} text={ctx.textDim} />;
  } else {
    const chartSide = (
      <div style={{ width: params.variant === "half" ? 190 : 168, flexShrink: 0 }}>
        <Chart slices={slices} ctx={ctx} variant={params.variant} />
      </div>
    );
    const legend = params.showLegend ? (
      <Legend slices={slices} ctx={ctx} showPercent={params.showPercent} />
    ) : null;

    content = (
      <div style={{ width: "100%", maxWidth: 360, padding: "4px 10px" }}>
        {title && (
          <div
            style={{
              fontSize: 14,
              fontWeight: 700,
              color: ctx.accent,
              textShadow: isNeon ? "var(--w-text-shadow)" : "none",
              marginBottom: 14,
              letterSpacing: "0.01em",
            }}
          >
            {title}
          </div>
        )}
        {params.variant === "half" ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            {chartSide}
            {legend && <div style={{ width: "100%", maxWidth: 260 }}>{legend}</div>}
          </div>
        ) : (
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            {chartSide}
            {legend && <div style={{ flex: 1, minWidth: 0 }}>{legend}</div>}
          </div>
        )}
      </div>
    );
  }

  return <WidgetShell params={params}>{content}</WidgetShell>;
}
