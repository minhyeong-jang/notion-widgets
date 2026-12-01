"use client";

import { useEffect, useState } from "react";
import { resolveColors } from "@nw/widget-core";
import { WidgetShell } from "../widget-shell";
import { useWidgetColorMode } from "../color-mode-context";
import type { FibonacciClockParams } from "./schema";
import {
  VIEW_H,
  VIEW_W,
  computeCells,
  getFibLabels,
  type CellKind,
} from "./fib";

const GAP = 3;
const RADIUS = 7;

/** Decorative golden-spiral path inside the 272×170 viewBox. */
function goldenSpiralPath(): string {
  const px = 224;
  const py = 118;
  const b = Math.log(1.618) / (Math.PI / 2);
  const r0 = 1.4;
  const rot = -2.2;
  let d = "";
  let started = false;
  for (let i = 0; i <= 200; i++) {
    const t = i * 0.08;
    const r = r0 * Math.exp(b * t);
    const x = px + r * Math.cos(t + rot);
    const y = py + r * Math.sin(t + rot);
    if (x < -40 || x > VIEW_W + 40 || y < -40 || y > VIEW_H + 40) break;
    d += `${started ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)} `;
    started = true;
  }
  return d.trim();
}

const SPIRAL_PATH = goldenSpiralPath();

export function FibonacciClockWidget({ params }: { params: FibonacciClockParams }) {
  const mode = useWidgetColorMode();
  const colors = resolveColors(params.accent, mode);
  const labels = getFibLabels(params.locale);

  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 2000);
    return () => clearInterval(id);
  }, []);

  const cells = computeCells(time.getHours(), time.getMinutes());

  const neon = params.style === "neon";
  const isDark = mode === "dark";

  // Hour and minute take the two extreme accent shades so they stay distinct
  // at a glance; "both" sits on the mid accent between them.
  const kindColor: Record<CellKind, string> = {
    hour: `#${colors.accentBright}`,
    minute: `#${colors.accentDeep}`,
    both: `#${colors.accent}`,
    off: `#${colors.surface2}`,
  };
  const offStroke = `#${colors.border}`;
  const textColor = `#${colors.text}`;
  const dimColor = `#${colors.textDim}`;
  const faintColor = `#${colors.textFaint}`;

  const h12 = time.getHours() % 12 === 0 ? 12 : time.getHours() % 12;
  const digital = `${h12}:${String(time.getMinutes()).padStart(2, "0")}`;

  const glow = (c: string): string | undefined =>
    neon ? `drop-shadow(0 0 2px ${c}) drop-shadow(0 0 5px ${c})` : undefined;

  const showSpiral = params.variant === "spiral";
  const bare = params.variant === "bare";

  const grid = (
    <svg
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      className="w-full block"
      role="img"
      aria-label={`Fibonacci clock ${digital}`}
    >
      {cells.map((cell, i) => {
        const lit = cell.kind !== "off";
        const fill = kindColor[cell.kind];
        return (
          <rect
            key={i}
            x={cell.rect.x + GAP}
            y={cell.rect.y + GAP}
            width={cell.rect.w - GAP * 2}
            height={cell.rect.h - GAP * 2}
            rx={RADIUS}
            fill={lit ? fill : kindColor.off}
            stroke={lit ? "none" : offStroke}
            strokeWidth={lit ? 0 : 1}
            fillOpacity={lit ? (neon ? 0.92 : 1) : neon ? 0.12 : 1}
            style={{
              filter: lit ? glow(fill) : undefined,
              transition: "fill 0.6s ease, fill-opacity 0.6s ease",
            }}
          />
        );
      })}

      {showSpiral && (
        <path
          d={SPIRAL_PATH}
          fill="none"
          stroke={isDark ? "#ffffff" : "#1c1917"}
          strokeOpacity={isDark ? 0.5 : 0.32}
          strokeWidth={2}
          strokeLinecap="round"
          style={{ filter: neon ? `drop-shadow(0 0 3px #fff)` : undefined }}
        />
      )}
    </svg>
  );

  if (bare) {
    return (
      <WidgetShell params={params}>
        <div className="w-full flex items-center justify-center" style={{ maxWidth: 300 }}>
          {grid}
        </div>
      </WidgetShell>
    );
  }

  const legend: Array<{ key: CellKind; label: string }> = [
    { key: "hour", label: labels.hour },
    { key: "minute", label: labels.minute },
    { key: "both", label: labels.both },
  ];

  return (
    <WidgetShell params={params}>
      <div className="w-full" style={{ maxWidth: 300 }}>
        <div className="flex items-baseline justify-between mb-3">
          <span
            className="font-semibold tracking-tight"
            style={{ color: textColor, fontSize: 14, textShadow: "var(--w-text-shadow)" }}
          >
            {labels.title}
          </span>
          <span
            className="font-semibold tabular-nums"
            style={{ color: `#${colors.accent}`, fontSize: 16, textShadow: "var(--w-text-shadow)" }}
          >
            {digital}
          </span>
        </div>

        {grid}

        {!showSpiral && (
          <div className="flex items-center justify-center gap-4 mt-3">
            {legend.map((l) => (
              <div key={l.key} className="flex items-center gap-1.5">
                <span
                  style={{
                    width: 11,
                    height: 11,
                    borderRadius: 3,
                    background: kindColor[l.key],
                    display: "inline-block",
                    filter: glow(kindColor[l.key]),
                  }}
                />
                <span style={{ color: dimColor, fontSize: 11 }}>{l.label}</span>
              </div>
            ))}
          </div>
        )}

        {showSpiral && (
          <div className="text-center mt-3">
            <span style={{ color: faintColor, fontSize: 11, letterSpacing: "0.04em" }}>
              1 · 1 · 2 · 3 · 5
            </span>
          </div>
        )}
      </div>
    </WidgetShell>
  );
}
