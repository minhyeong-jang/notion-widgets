"use client";

import { useMemo } from "react";
import { resolveColors } from "@nw/widget-core";
import { WidgetShell } from "../widget-shell";
import { useWidgetColorMode } from "../color-mode-context";
import type { RadarChartParams } from "./schema";
import { axisAngle, polar, parseAxes, polygonPath } from "./radar";

function hexToRgba(hex: string, opacity: number): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${opacity})`;
}

const W = 300;
const H = 232;
const CX = 150;
const CY = 112;
const R = 74;
const LEVELS = 4;
const LABEL_GAP = 16;

export function RadarChartWidget({ params }: { params: RadarChartParams }) {
  const mode = useWidgetColorMode();
  const colors = resolveColors(params.accent, mode);

  const axes = useMemo(
    () => parseAxes(params.labels, params.values, params.max),
    [params.labels, params.values, params.max],
  );
  const n = axes.length;

  const isNeon = params.style === "neon";
  const accent = `#${colors.accent}`;
  const accentBright = `#${colors.accentBright}`;
  const text = `#${colors.text}`;
  const textDim = `#${colors.textDim}`;
  const textFaint = `#${colors.textFaint}`;
  const border = `#${colors.border}`;

  const gridColor = isNeon ? hexToRgba(accent, 0.22) : border;
  const gridOuter = isNeon ? hexToRgba(accent, 0.38) : `#${colors.borderStrong}`;
  const spokeColor = isNeon ? hexToRgba(accent, 0.22) : hexToRgba(`#${colors.textFaint}`, 0.4);
  const fillColor = hexToRgba(accent, isNeon ? 0.16 : 0.22);
  const glow = isNeon ? `drop-shadow(0 0 4px ${accentBright})` : undefined;

  const showGrid = params.variant !== "minimal";
  const isRings = params.variant === "rings";

  // Outer vertices (for spokes + web grid geometry).
  const outer = axes.map((_, i) => polar(CX, CY, R, axisAngle(i, n)));

  // Concentric grid rings.
  const gridEls: React.ReactNode[] = [];
  if (showGrid) {
    for (let l = 1; l <= LEVELS; l++) {
      const rr = (l / LEVELS) * R;
      const isOuterRing = l === LEVELS;
      const stroke = isOuterRing ? gridOuter : gridColor;
      if (isRings) {
        gridEls.push(
          <circle key={`g${l}`} cx={CX} cy={CY} r={rr} fill="none" stroke={stroke} strokeWidth={1} />,
        );
      } else {
        const pts = axes.map((_, i) => polar(CX, CY, rr, axisAngle(i, n)));
        gridEls.push(
          <path key={`g${l}`} d={polygonPath(pts)} fill="none" stroke={stroke} strokeWidth={1} />,
        );
      }
    }
  }

  // Data points.
  const dataPts = axes.map((a, i) => polar(CX, CY, (a.value / params.max) * R, axisAngle(i, n)));
  const dataPath = polygonPath(dataPts);

  return (
    <WidgetShell params={params}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        {params.showTitle && (
          <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
            <span
              style={{
                width: 9,
                height: 9,
                borderRadius: 2,
                backgroundColor: accent,
                boxShadow: isNeon ? `0 0 6px ${accent}` : undefined,
              }}
            />
            <span
              style={{
                fontSize: 14,
                fontWeight: 600,
                letterSpacing: isNeon ? "1.5px" : "0.02em",
                color: isNeon ? accentBright : text,
                fontFamily: isNeon ? "monospace" : undefined,
                textShadow: "var(--w-text-shadow)",
              }}
            >
              {isNeon ? `> ${params.title}` : params.title}
            </span>
          </div>
        )}

        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ overflow: "visible" }}>
          {/* spokes */}
          {outer.map((p, i) => (
            <line key={`s${i}`} x1={CX} y1={CY} x2={p.x} y2={p.y} stroke={spokeColor} strokeWidth={1} />
          ))}
          {/* grid rings */}
          {gridEls}

          {/* data polygon */}
          <path
            d={dataPath}
            fill={fillColor}
            stroke={accent}
            strokeWidth={2}
            strokeLinejoin="round"
            style={{ filter: glow }}
          />
          {/* vertices */}
          {dataPts.map((p, i) => (
            <circle
              key={`v${i}`}
              cx={p.x}
              cy={p.y}
              r={3.2}
              fill={accentBright}
              style={{ filter: glow }}
            />
          ))}

          {/* axis labels */}
          {axes.map((a, i) => {
            const lp = polar(CX, CY, R + LABEL_GAP, axisAngle(i, n));
            const dx = lp.x - CX;
            const anchor = dx > 1 ? "start" : dx < -1 ? "end" : "middle";
            return (
              <text
                key={`l${i}`}
                x={lp.x}
                y={lp.y}
                textAnchor={anchor}
                dominantBaseline="central"
                style={{
                  fontSize: 11,
                  fontWeight: 500,
                  fill: isNeon ? accent : textDim,
                  fontFamily: isNeon ? "monospace" : undefined,
                }}
              >
                {a.label}
                {params.showValues && (
                  <tspan
                    x={lp.x}
                    dy={13}
                    style={{ fontSize: 10, fontWeight: 600, fill: isNeon ? accentBright : textFaint }}
                  >
                    {a.value}
                  </tspan>
                )}
              </text>
            );
          })}
        </svg>
      </div>
    </WidgetShell>
  );
}
