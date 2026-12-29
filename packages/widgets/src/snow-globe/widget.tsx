"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { resolveColors } from "@nw/widget-core";
import { WidgetShell } from "../widget-shell";
import { useWidgetColorMode } from "../color-mode-context";
import type { SnowGlobeParams } from "./schema";

/* ── color helpers (everything derives from the accent / theme) ── */

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}
function rgba(hex: string, a: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}
/** Blend two hex colors; t=0 → a, t=1 → b. */
function mix(a: string, b: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const bl = Math.round(b1 + (b2 - b1) * t);
  return `#${[r, g, bl].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

/* ── deterministic snow (stable across SSR / client) ── */

function rand(i: number, salt: number): number {
  const x = Math.sin((i + 1) * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

interface Flake {
  left: number;
  size: number;
  dur: number;
  delay: number;
  swayDur: number;
  sway: number;
  opacity: number;
}

/** Round to fixed precision so SSR and client stringify styles identically. */
function q(n: number, p = 2): number {
  const f = 10 ** p;
  return Math.round(n * f) / f;
}

function buildFlakes(count: number): Flake[] {
  return Array.from({ length: count }, (_, i) => ({
    left: q(rand(i, 1) * 100, 2),
    size: q(1.8 + rand(i, 2) * 3.4, 2),
    dur: q(5.5 + rand(i, 3) * 8, 2),
    delay: q(-rand(i, 4) * 14, 2),
    swayDur: q(2 + rand(i, 5) * 3, 2),
    sway: q(4 + rand(i, 6) * 8, 1),
    opacity: q(0.45 + rand(i, 7) * 0.55, 2),
  }));
}

/* ── the little winter scenes (viewBox 0 0 120 110) ── */

interface SceneColors {
  tree: string;
  trunk: string;
  snow: string;
  wall: string;
  roof: string;
  window: string;
  accent: string;
  accentBright: string;
}

function Trees({ c }: { c: SceneColors }) {
  const tree = (x: number, y: number, s: number) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-2} y={30} width={4} height={8} rx={1} fill={c.trunk} />
      <polygon points="0,-6 14,16 -14,16" fill={c.tree} />
      <polygon points="0,6 12,26 -12,26" fill={c.tree} />
      <polygon points="0,-6 6,2 -6,2" fill={c.snow} opacity={0.9} />
      <polygon points="0,6 6,13 -6,13" fill={c.snow} opacity={0.75} />
    </g>
  );
  return (
    <g>
      {tree(34, 44, 1.15)}
      {tree(86, 52, 0.85)}
      {tree(62, 50, 1.0)}
    </g>
  );
}

function House({ c }: { c: SceneColors }) {
  return (
    <g>
      {/* little tree */}
      <g transform="translate(26 52) scale(0.8)">
        <rect x={-2} y={26} width={4} height={8} rx={1} fill={c.trunk} />
        <polygon points="0,-4 13,24 -13,24" fill={c.tree} />
        <polygon points="0,-4 6,4 -6,4" fill={c.snow} opacity={0.85} />
      </g>
      {/* cabin */}
      <g transform="translate(70 44)">
        <rect x={-20} y={14} width={40} height={30} rx={2} fill={c.wall} />
        <polygon points="-26,16 0,-8 26,16" fill={c.roof} />
        <polygon points="-26,16 0,-8 26,16" fill={c.snow} opacity={0.18} />
        <path d="M-26,16 L0,-8 L26,16" fill="none" stroke={c.snow} strokeWidth={3} strokeLinejoin="round" opacity={0.9} />
        <rect x={-7} y={24} width={14} height={20} rx={1} fill={c.trunk} />
        <rect x={10} y={22} width={9} height={9} rx={1.5} fill={c.window} />
        <rect x={10} y={22} width={9} height={9} rx={1.5} fill="none" stroke={rgba("#000000", 0.15)} strokeWidth={0.6} />
      </g>
    </g>
  );
}

function Snowman({ c }: { c: SceneColors }) {
  return (
    <g transform="translate(60 46)">
      {/* arms */}
      <path d="M-11,2 L-26,-6 M-20,-6 L-26,-6 L-24,-11" fill="none" stroke={c.trunk} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M11,2 L26,-6 M20,-6 L26,-6 L24,-11" fill="none" stroke={c.trunk} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={0} cy={22} r={18} fill={c.snow} />
      <circle cx={0} cy={2} r={13} fill={c.snow} />
      <circle cx={0} cy={-15} r={9} fill={c.snow} />
      {/* scarf */}
      <path d="M-9,-10 Q0,-4 9,-10 L9,-6 Q0,0 -9,-6 Z" fill={c.accent} />
      <rect x={-3} y={-8} width={5} height={12} rx={2} fill={c.accent} transform="rotate(12 0 -2)" />
      {/* face + buttons */}
      <circle cx={-3.2} cy={-17} r={1.3} fill={c.trunk} />
      <circle cx={3.2} cy={-17} r={1.3} fill={c.trunk} />
      <polygon points="0,-14 10,-12.5 0,-11.5" fill={c.accentBright} />
      <circle cx={0} cy={-2} r={1.4} fill={c.trunk} />
      <circle cx={0} cy={4} r={1.4} fill={c.trunk} />
      {/* hat */}
      <rect x={-11} y={-25} width={22} height={3.5} rx={1.5} fill={c.trunk} />
      <rect x={-7} y={-34} width={14} height={11} rx={1.5} fill={c.trunk} />
      <rect x={-7} y={-27} width={14} height={2.5} fill={c.accent} />
    </g>
  );
}

const SCENES = { trees: Trees, house: House, snowman: Snowman } as const;

/* ── the dome (sky + scene + snow + glass) ── */

function Dome({
  w,
  h,
  shape,
  colors,
  sceneColors,
  SceneComp,
  flakes,
  snowColor,
  glowColor,
  isDark,
  shakeKey,
  shaking,
  neon,
  accentHex,
}: {
  w: number;
  h: number;
  shape: "circle" | "oval";
  colors: ReturnType<typeof resolveColors>;
  sceneColors: SceneColors;
  SceneComp: (p: { c: SceneColors }) => React.JSX.Element;
  flakes: Flake[];
  snowColor: string;
  glowColor: string;
  isDark: boolean;
  shakeKey: number;
  shaking: boolean;
  neon: boolean;
  accentHex: string;
}) {
  const skyTop = isDark ? `#${colors.accentDeep}` : `#${colors.accentBright}`;
  const skyBottom = isDark ? mix(`#${colors.accentDeep}`, "#060a12", 0.35) : `#${colors.accent}`;
  const groundColor = snowColor;
  const radius = shape === "circle" ? "50%" : "46% 46% 46% 46% / 50% 50% 50% 50%";

  return (
    <div
      style={{
        position: "relative",
        width: w,
        height: h,
        borderRadius: radius,
        overflow: "hidden",
        boxShadow: `inset 0 -10px 24px ${rgba("#000000", isDark ? 0.45 : 0.18)}, inset 0 6px 16px ${rgba(snowColor, 0.25)}, 0 10px 30px ${rgba("#000000", isDark ? 0.5 : 0.18)}${neon ? `, 0 0 30px ${rgba(accentHex, 0.55)}, 0 0 8px ${rgba(accentHex, 0.4)}` : ""}`,
        animation: shaking ? "sg-wobble 0.6s ease-in-out" : undefined,
      }}
    >
      {/* sky + scene */}
      <svg
        viewBox="0 0 120 110"
        preserveAspectRatio="xMidYMid slice"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }}
      >
        <defs>
          <linearGradient id="sg-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={skyTop} />
            <stop offset="100%" stopColor={skyBottom} />
          </linearGradient>
          <radialGradient id="sg-glow" cx="78%" cy="22%" r="55%">
            <stop offset="0%" stopColor={rgba(glowColor, isDark ? 0.9 : 0.8)} />
            <stop offset="35%" stopColor={rgba(glowColor, 0.18)} />
            <stop offset="100%" stopColor={rgba(glowColor, 0)} />
          </radialGradient>
        </defs>
        <rect x={0} y={0} width={120} height={110} fill="url(#sg-sky)" />
        <rect x={0} y={0} width={120} height={110} fill="url(#sg-glow)" />
        {/* moon */}
        <circle cx={94} cy={24} r={9} fill={snowColor} opacity={isDark ? 0.95 : 0.9} />
        <circle cx={90} cy={21} r={9} fill={skyTop} opacity={0.55} />
        {/* ground */}
        <ellipse cx={60} cy={108} rx={92} ry={26} fill={groundColor} />
        <ellipse cx={60} cy={112} rx={70} ry={20} fill={mix(groundColor, "#9fb3c9", 0.18)} opacity={0.5} />
        <SceneComp c={sceneColors} />
      </svg>

      {/* snow */}
      <div
        key={shakeKey}
        aria-hidden
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        {flakes.map((f, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${f.left}%`,
              top: "0",
              width: `${f.size}px`,
              height: `${f.size}px`,
              animation: `sg-fall ${shaking ? q(f.dur / 2.2, 2) : f.dur}s linear ${f.delay}s infinite`,
            }}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                borderRadius: "50%",
                background: snowColor,
                opacity: f.opacity,
                boxShadow: `0 0 ${f.size}px ${rgba(snowColor, 0.6)}`,
                animation: `sg-sway ${f.swayDur}s ease-in-out ${f.delay}s infinite alternate`,
                ["--sway" as string]: `${f.sway}px`,
              }}
            />
          </div>
        ))}
      </div>

      {/* glass gloss + rim */}
      <div
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: radius,
          background: `radial-gradient(120% 90% at 28% 12%, ${rgba("#ffffff", 0.4)} 0%, ${rgba("#ffffff", 0.08)} 18%, transparent 42%)`,
          boxShadow: `inset 0 0 0 2px ${neon ? rgba(accentHex, 0.75) : rgba("#ffffff", isDark ? 0.14 : 0.3)}, inset 0 0 18px ${neon ? rgba(accentHex, 0.35) : rgba("#ffffff", 0.12)}`,
          pointerEvents: "none",
        }}
      />
    </div>
  );
}

/* ── widget ── */

export function SnowGlobeWidget({ params }: { params: SnowGlobeParams }) {
  const mode = useWidgetColorMode();
  const isDark = mode === "dark";
  const colors = resolveColors(params.accent, mode);

  const count = params.snow === "light" ? 14 : params.snow === "heavy" ? 44 : 26;
  const flakes = useMemo(() => buildFlakes(count), [count]);

  const snowColor = isDark ? "#eaf2fb" : "#ffffff";
  const glowColor = `#${colors.accentBright}`;
  const sceneColors: SceneColors = useMemo(
    () => ({
      tree: mix(`#${colors.accentDeep}`, "#05070a", isDark ? 0.4 : 0.22),
      trunk: mix(`#${colors.accentDeep}`, "#05070a", isDark ? 0.62 : 0.45),
      snow: snowColor,
      wall: mix(`#${colors.accent}`, "#05070a", isDark ? 0.3 : 0.12),
      roof: mix(`#${colors.accentDeep}`, "#05070a", isDark ? 0.5 : 0.3),
      window: `#${colors.accentBright}`,
      accent: `#${colors.accent}`,
      accentBright: `#${colors.accentBright}`,
    }),
    [colors, isDark, snowColor],
  );

  const SceneComp = SCENES[params.scene];

  const [shakeKey, setShakeKey] = useState(0);
  const [shaking, setShaking] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shake = useCallback(() => {
    setShakeKey((k) => k + 1);
    setShaking(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setShaking(false), 650);
  }, []);

  const variant = params.variant;
  const neon = params.style === "neon";
  const accentHex = `#${colors.accent}`;
  const shape: "circle" | "oval" = variant === "oval" ? "oval" : "circle";
  const w = variant === "oval" ? 188 : 214;
  const h = variant === "oval" ? 236 : 214;

  const titleColor = `#${colors.accent}`;

  const keyframes = (
    <style>{`
      @keyframes sg-fall { from { transform: translateY(-14px); } to { transform: translateY(${h + 16}px); } }
      @keyframes sg-sway { from { transform: translateX(calc(var(--sway) * -1)); } to { transform: translateX(var(--sway)); } }
      @keyframes sg-wobble {
        0%,100% { transform: rotate(0deg); }
        20% { transform: rotate(-2.2deg); }
        45% { transform: rotate(1.8deg); }
        70% { transform: rotate(-1deg); }
      }
    `}</style>
  );

  const dome = (
    <div
      onClick={params.interactive ? shake : undefined}
      role={params.interactive ? "button" : undefined}
      aria-label={params.interactive ? "Shake the snow globe" : undefined}
      tabIndex={params.interactive ? 0 : undefined}
      onKeyDown={
        params.interactive
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                shake();
              }
            }
          : undefined
      }
      style={{ cursor: params.interactive ? "pointer" : "default", lineHeight: 0 }}
    >
      <Dome
        w={w}
        h={h}
        shape={shape}
        colors={colors}
        sceneColors={sceneColors}
        SceneComp={SceneComp}
        flakes={flakes}
        snowColor={snowColor}
        glowColor={glowColor}
        isDark={isDark}
        shakeKey={shakeKey}
        shaking={shaking}
        neon={neon}
        accentHex={accentHex}
      />
    </div>
  );

  /* ── frameless: dome + caption, no base ── */
  if (variant === "frameless") {
    return (
      <WidgetShell params={params}>
        {keyframes}
        <div className="flex flex-col items-center" style={{ gap: 14 }}>
          {dome}
          {params.title && (
            <div
              className="truncate text-center"
              style={{
                maxWidth: w + 20,
                fontSize: 13,
                fontWeight: 600,
                letterSpacing: neon ? "0.12em" : "0.04em",
                textTransform: neon ? "uppercase" : "none",
                fontFamily: neon ? "var(--font-geist-mono, monospace)" : "inherit",
                color: titleColor,
                textShadow: "var(--w-text-shadow)",
              }}
            >
              {params.title}
            </div>
          )}
        </div>
      </WidgetShell>
    );
  }

  /* ── classic / oval: dome sitting on a wooden base with a name plate ── */
  const baseColor = neon
    ? mix("#05070a", accentHex, 0.12)
    : mix(`#${colors.accentDeep}`, "#1a1205", isDark ? 0.55 : 0.4);
  const baseTop = mix(baseColor, "#ffffff", 0.14);
  const baseW = variant === "oval" ? 150 : 176;

  return (
    <WidgetShell params={params}>
      {keyframes}
      <div className="flex flex-col items-center" style={{ marginTop: 6 }}>
        <div style={{ marginBottom: -12, zIndex: 2 }}>{dome}</div>
        <div
          style={{
            width: baseW,
            padding: "15px 16px 13px",
            borderRadius: "14px 14px 16px 16px",
            background: `linear-gradient(${baseTop}, ${baseColor})`,
            border: neon ? `1px solid ${rgba(accentHex, 0.55)}` : undefined,
            boxShadow: neon
              ? `0 10px 24px ${rgba("#000000", 0.5)}, 0 0 20px ${rgba(accentHex, 0.3)}`
              : `0 12px 24px ${rgba("#000000", isDark ? 0.45 : 0.2)}, inset 0 2px 1px ${rgba("#ffffff", 0.14)}`,
            textAlign: "center",
          }}
        >
          <div
            className="truncate"
            style={{
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: neon ? "0.12em" : "0.06em",
              textTransform: neon ? "uppercase" : "none",
              fontFamily: neon ? "var(--font-geist-mono, monospace)" : "inherit",
              color: neon ? accentHex : mix(snowColor, baseColor, 0.08),
              textShadow: neon ? "var(--w-text-shadow)" : `0 1px 1px ${rgba("#000000", 0.4)}`,
            }}
          >
            {params.title}
          </div>
        </div>
      </div>
    </WidgetShell>
  );
}
