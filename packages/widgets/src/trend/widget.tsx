"use client";

import { useId } from "react";
import { resolveColors } from "@nw/widget-core";
import { WidgetShell } from "../widget-shell";
import { useWidgetColorMode } from "../color-mode-context";
import type { TrendParams } from "./schema";

/* ─────────────────────────── helpers ─────────────────────────── */

function hexToRgba(hex: string, a: number): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}

function parseData(raw: string): number[] {
  return raw
    .split(",")
    .map((s) => parseFloat(s.trim()))
    .filter((n) => Number.isFinite(n));
}

/** Trim trailing zeros from a formatted number. */
function fmt(n: number): string {
  const r = Math.round(n * 100) / 100;
  return Number.isInteger(r) ? String(r) : String(r);
}

interface Pt {
  x: number;
  y: number;
}

function smoothPath(pts: Pt[]): string {
  if (pts.length < 2) return pts.length ? `M ${pts[0].x},${pts[0].y}` : "";
  let d = `M ${pts[0].x},${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x.toFixed(2)},${c1y.toFixed(2)} ${c2x.toFixed(2)},${c2y.toFixed(2)} ${p2.x.toFixed(2)},${p2.y.toFixed(2)}`;
  }
  return d;
}

function stepPath(pts: Pt[]): string {
  if (!pts.length) return "";
  let d = `M ${pts[0].x},${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    d += ` L ${pts[i].x},${pts[i - 1].y} L ${pts[i].x},${pts[i].y}`;
  }
  return d;
}

/* ─────────────────────────── component ─────────────────────────── */

const W = 280;
const H = 92;
const PAD_Y = 10;

export function TrendWidget({ params }: { params: TrendParams }) {
  const mode = useWidgetColorMode();
  const colors = resolveColors(params.accent, mode);
  const isNeon = params.style === "neon";
  const gradId = useId().replace(/:/g, "");

  const values = parseData(params.data);

  const stroke = isNeon ? `#${colors.accentBright}` : `#${colors.accent}`;
  const text = `#${colors.text}`;
  const textDim = `#${colors.textDim}`;
  const textFaint = `#${colors.textFaint}`;
  const track = `#${colors.track}`;
  const monoFont = isNeon ? "monospace" : undefined;

  const n = values.length;
  const min = n ? Math.min(...values) : 0;
  const max = n ? Math.max(...values) : 0;
  const flat = max === min;
  const span = max - min || 1;

  const pts: Pt[] = values.map((v, i) => {
    const x = n === 1 ? W / 2 : (i / (n - 1)) * W;
    const norm = flat ? 0.5 : (v - min) / span; // 0..1 (centered when all equal)
    const y = PAD_Y + (1 - norm) * (H - PAD_Y * 2);
    return { x, y };
  });

  const linePath = params.variant === "stepped" ? stepPath(pts) : smoothPath(pts);
  const last = pts[pts.length - 1];

  // Area fill path (closed to baseline).
  let areaPath = "";
  if (pts.length >= 1 && params.variant !== "line") {
    areaPath = `${linePath} L ${last.x},${H} L ${pts[0].x},${H} Z`;
  }

  const current = n ? values[n - 1] : 0;
  const first = n ? values[0] : 0;
  const delta = current - first;
  const deltaUp = delta > 0;
  const deltaFlat = delta === 0;

  const strokeWidth = params.variant === "line" ? 2.5 : 2.75;

  return (
    <WidgetShell params={params}>
      <div
        className="flex flex-col"
        style={{ padding: "16px 20px", gap: 12, width: "100%", maxWidth: 320 }}
      >
        {/* ── header ── */}
        {params.showValue && (
          <div className="flex items-start justify-between" style={{ gap: 12 }}>
            <div className="flex flex-col" style={{ gap: 3, minWidth: 0 }}>
              {params.label && (
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    letterSpacing: isNeon ? "1.5px" : "0.04em",
                    textTransform: isNeon ? "uppercase" : "none",
                    color: isNeon ? stroke : textDim,
                    fontFamily: monoFont,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {params.label}
                </span>
              )}
              <div className="flex items-baseline" style={{ gap: 4 }}>
                <span
                  className="tabular-nums"
                  style={{
                    fontSize: 34,
                    fontWeight: 700,
                    lineHeight: 1,
                    color: isNeon ? stroke : text,
                    fontFamily: monoFont,
                    textShadow: isNeon ? `0 0 7px ${hexToRgba(stroke, 0.7)}` : "none",
                    letterSpacing: isNeon ? "0.5px" : "-0.02em",
                  }}
                >
                  {n ? fmt(current) : "—"}
                </span>
                {params.unit && n > 0 && (
                  <span
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      color: isNeon ? stroke : textFaint,
                      fontFamily: monoFont,
                    }}
                  >
                    {params.unit}
                  </span>
                )}
              </div>
            </div>

            {n >= 2 && (
              <span
                className="inline-flex items-center tabular-nums"
                style={{
                  gap: 3,
                  flexShrink: 0,
                  fontSize: 12.5,
                  fontWeight: 700,
                  padding: "4px 9px",
                  borderRadius: isNeon ? 4 : 999,
                  color: isNeon ? stroke : deltaFlat ? textDim : stroke,
                  background: isNeon ? "transparent" : hexToRgba(stroke, 0.12),
                  border: isNeon ? `1px solid ${stroke}` : "none",
                  fontFamily: monoFont,
                  boxShadow: isNeon ? `0 0 8px ${hexToRgba(stroke, 0.3)}` : "none",
                }}
              >
                {!deltaFlat && (
                  <svg width={11} height={11} viewBox="0 0 24 24" fill="none" aria-hidden>
                    <path
                      d={deltaUp ? "M12 5l7 8h-4v6h-6v-6H5l7-8z" : "M12 19l-7-8h4V5h6v6h4l-7 8z"}
                      fill={isNeon ? stroke : stroke}
                    />
                  </svg>
                )}
                {deltaFlat ? "±0" : `${deltaUp ? "+" : "−"}${fmt(Math.abs(delta))}`}
              </span>
            )}
          </div>
        )}

        {/* ── chart ── */}
        <svg
          width="100%"
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="xMidYMid meet"
          style={{ display: "block", width: "100%", height: "auto", overflow: "visible" }}
          role="img"
          aria-label={`${params.label} trend chart`}
        >
          <defs>
            <linearGradient id={`trend-${gradId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={stroke} stopOpacity={isNeon ? 0.35 : 0.32} />
              <stop offset="100%" stopColor={stroke} stopOpacity={0} />
            </linearGradient>
          </defs>

          {/* baseline */}
          <line x1={0} y1={H - 0.5} x2={W} y2={H - 0.5} stroke={track} strokeWidth={1} opacity={0.6} />

          {n === 0 && (
            <text x={W / 2} y={H / 2} textAnchor="middle" dominantBaseline="middle" fill={textFaint} fontSize={13}>
              no data
            </text>
          )}

          {areaPath && <path d={areaPath} fill={`url(#trend-${gradId})`} stroke="none" />}

          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke={stroke}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              style={isNeon ? { filter: `drop-shadow(0 0 4px ${hexToRgba(stroke, 0.8)})` } : undefined}
            />
          )}

          {/* per-point dots for the line variant */}
          {params.variant === "line" &&
            n > 1 &&
            pts.map((p, i) => (
              <circle
                key={i}
                cx={p.x}
                cy={p.y}
                r={2.75}
                fill={stroke}
                opacity={i === n - 1 ? 1 : 0.85}
                vectorEffect="non-scaling-stroke"
              />
            ))}

          {/* emphasized last point */}
          {n > 0 && (
            <>
              <circle
                cx={last.x}
                cy={last.y}
                r={6}
                fill={hexToRgba(stroke, 0.22)}
                vectorEffect="non-scaling-stroke"
              />
              <circle
                cx={last.x}
                cy={last.y}
                r={3.5}
                fill={stroke}
                vectorEffect="non-scaling-stroke"
                style={isNeon ? { filter: `drop-shadow(0 0 5px ${stroke})` } : undefined}
              />
            </>
          )}
        </svg>
      </div>
    </WidgetShell>
  );
}
