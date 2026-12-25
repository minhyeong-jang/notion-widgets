"use client";

import { resolveColors } from "@nw/widget-core";
import { WidgetShell } from "../widget-shell";
import { useWidgetColorMode } from "../color-mode-context";
import type { GaugeParams } from "./schema";

function polar(cx: number, cy: number, r: number, deg: number) {
  // deg: 0 = up (12 o'clock), increasing clockwise.
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function arcPath(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  const s = polar(cx, cy, r, startDeg);
  const e = polar(cx, cy, r, endDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${s.x.toFixed(2)} ${s.y.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${e.x.toFixed(2)} ${e.y.toFixed(2)}`;
}

function fmt(n: number): string {
  if (Number.isInteger(n)) return String(n);
  return n.toFixed(1);
}

export function GaugeWidget({ params }: { params: GaugeParams }) {
  const colorMode = useWidgetColorMode();
  const colors = resolveColors(params.accent, colorMode);
  const neon = params.style === "neon";

  const min = params.min;
  const max = params.max;
  const span = max - min;
  const clamped = Math.max(min, Math.min(max, params.value));
  const frac = span > 0 ? (clamped - min) / span : 0;

  const accent = `#${colors.accent}`;
  const accentBright = `#${colors.accentBright}`;
  const accentDeep = `#${colors.accentDeep}`;
  const track = neon ? `rgba(${hexRgb(colors.accent)},0.18)` : `#${colors.track}`;
  const text = neon ? accent : `#${colors.text}`;
  const textDim = neon ? `rgba(${hexRgb(colors.accent)},0.7)` : `#${colors.textDim}`;
  const textFaint = neon ? `rgba(${hexRgb(colors.accent)},0.5)` : `#${colors.textFaint}`;

  const gid = `gauge-${params.accent}-${params.variant}-${colorMode}`;
  const glow = neon ? `drop-shadow(0 0 4px ${accent})` : undefined;

  const valueStr = fmt(clamped);

  // ----- geometry -----
  const isNeedle = params.variant === "needle";
  const cx = 110;
  const cy = isNeedle ? 102 : 116;
  const r = isNeedle ? 80 : 86;
  const startDeg = isNeedle ? 240 : 270;
  const sweep = isNeedle ? 240 : 180;
  const endDeg = startDeg + sweep;
  const strokeW = 16;

  const viewH = isNeedle ? 184 : 150;

  const defs = (
    <defs>
      <linearGradient id={gid} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor={accentDeep} />
        <stop offset="100%" stopColor={accentBright} />
      </linearGradient>
    </defs>
  );

  const valueText = params.showValue && (
    <g>
      <text
        x={cx}
        y={isNeedle ? cy + 40 : cy - 14}
        textAnchor="middle"
        style={{
          fontFamily: "inherit",
          fontSize: isNeedle ? 30 : 38,
          fontWeight: 800,
          fill: text,
          letterSpacing: "-0.02em",
        }}
      >
        {valueStr}
        <tspan style={{ fontSize: isNeedle ? 15 : 17, fontWeight: 600, fill: textDim }} dx={3}>
          {params.unit}
        </tspan>
      </text>
      {params.label && (
        <text
          x={cx}
          y={isNeedle ? cy + 60 : cy + 10}
          textAnchor="middle"
          style={{
            fontFamily: "inherit",
            fontSize: 13,
            fontWeight: 600,
            fill: textFaint,
            letterSpacing: "0.04em",
            textTransform: "uppercase",
          }}
        >
          {neon ? `[ ${params.label} ]` : params.label}
        </text>
      )}
    </g>
  );

  // ----- ARC -----
  if (params.variant === "arc") {
    const fillEnd = startDeg + frac * sweep;
    return (
      <WidgetShell params={params}>
        <svg viewBox={`0 0 220 ${viewH}`} style={{ width: "100%", maxWidth: 300, display: "block" }}>
          {defs}
          <path d={arcPath(cx, cy, r, startDeg, endDeg)} fill="none" stroke={track} strokeWidth={strokeW} strokeLinecap="round" />
          {frac > 0.001 && (
            <path
              d={arcPath(cx, cy, r, startDeg, fillEnd)}
              fill="none"
              stroke={`url(#${gid})`}
              strokeWidth={strokeW}
              strokeLinecap="round"
              style={{ filter: glow }}
            />
          )}
          {valueText}
        </svg>
      </WidgetShell>
    );
  }

  // ----- SEGMENTS -----
  if (params.variant === "segments") {
    const N = 18;
    const gap = 2.4; // degrees between segments
    const segSpan = (sweep - gap * (N - 1)) / N;
    const litCount = Math.round(frac * N);
    const segs = [];
    for (let i = 0; i < N; i++) {
      const a0 = startDeg + i * (segSpan + gap);
      const a1 = a0 + segSpan;
      const lit = i < litCount;
      segs.push(
        <path
          key={i}
          d={arcPath(cx, cy, r, a0, a1)}
          fill="none"
          stroke={lit ? `url(#${gid})` : track}
          strokeWidth={strokeW}
          strokeLinecap="butt"
          style={{ filter: lit ? glow : undefined }}
        />,
      );
    }
    return (
      <WidgetShell params={params}>
        <svg viewBox={`0 0 220 ${viewH}`} style={{ width: "100%", maxWidth: 300, display: "block" }}>
          {defs}
          {segs}
          {valueText}
        </svg>
      </WidgetShell>
    );
  }

  // ----- NEEDLE -----
  const fillEnd = startDeg + frac * sweep;
  const needleAngle = startDeg + frac * sweep;
  const needleTip = polar(cx, cy, r - 6, needleAngle);
  const needleBase1 = polar(cx, cy, 6, needleAngle + 90);
  const needleBase2 = polar(cx, cy, 6, needleAngle - 90);
  const needleColor = neon ? accent : text;

  // Major ticks at 0, .25, .5, .75, 1
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t, i) => {
    const a = startDeg + t * sweep;
    const p1 = polar(cx, cy, r - strokeW - 3, a);
    const p2 = polar(cx, cy, r - strokeW - 11, a);
    return (
      <line
        key={i}
        x1={p1.x}
        y1={p1.y}
        x2={p2.x}
        y2={p2.y}
        stroke={textFaint}
        strokeWidth={2}
        strokeLinecap="round"
      />
    );
  });

  const minP = polar(cx, cy, r, startDeg);
  const maxP = polar(cx, cy, r, endDeg);

  return (
    <WidgetShell params={params}>
      <svg viewBox={`0 0 220 ${viewH}`} style={{ width: "100%", maxWidth: 300, display: "block" }}>
        {defs}
        <path d={arcPath(cx, cy, r, startDeg, endDeg)} fill="none" stroke={track} strokeWidth={strokeW} strokeLinecap="round" />
        {frac > 0.001 && (
          <path
            d={arcPath(cx, cy, r, startDeg, fillEnd)}
            fill="none"
            stroke={`url(#${gid})`}
            strokeWidth={strokeW}
            strokeLinecap="round"
            style={{ filter: glow }}
          />
        )}
        {ticks}
        {/* needle */}
        <polygon
          points={`${needleTip.x.toFixed(2)},${needleTip.y.toFixed(2)} ${needleBase1.x.toFixed(2)},${needleBase1.y.toFixed(2)} ${needleBase2.x.toFixed(2)},${needleBase2.y.toFixed(2)}`}
          fill={needleColor}
          style={{ filter: glow }}
        />
        <circle cx={cx} cy={cy} r={8} fill={needleColor} style={{ filter: glow }} />
        <circle cx={cx} cy={cy} r={3.5} fill={neon ? "#000" : `#${colors.bg}`} />
        {/* min / max labels */}
        <text x={minP.x - 2} y={minP.y + 16} textAnchor="middle" style={{ fontFamily: "inherit", fontSize: 11, fontWeight: 600, fill: textFaint }}>
          {fmt(min)}
        </text>
        <text x={maxP.x + 2} y={maxP.y + 16} textAnchor="middle" style={{ fontFamily: "inherit", fontSize: 11, fontWeight: 600, fill: textFaint }}>
          {fmt(max)}
        </text>
        {valueText}
      </svg>
    </WidgetShell>
  );
}

function hexRgb(hex: string): string {
  const h = hex.replace("#", "").slice(0, 6);
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `${r},${g},${b}`;
}
