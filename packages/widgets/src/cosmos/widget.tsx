"use client";

import { resolveColors } from "@nw/widget-core";
import { WidgetShell } from "../widget-shell";
import { useWidgetColorMode } from "../color-mode-context";
import type { CosmosParams } from "./schema";
import { defaultCaption } from "./schema";
import {
  METEORS,
  PLANETS,
  STAR_FIELD,
  STAR_FIELD_SPARSE,
  type Star,
} from "./stars";

const VW = 160;
const VH = 100;

function hexToRgba(hex: string, opacity: number): string {
  const h = hex.replace("#", "").slice(0, 6);
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${opacity})`;
}

interface SceneColors {
  accent: string;
  starBig: string;
  starSmall: string;
  isDark: boolean;
  isNeon: boolean;
}

/* Blend two hex colors (no #) by t in 0..1 */
function mix(a: string, b: string, t: number): string {
  const pa = [0, 2, 4].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [0, 2, 4].map((i) => parseInt(b.slice(i, i + 2), 16));
  const out = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return "#" + out.map((v) => v.toString(16).padStart(2, "0")).join("");
}

function Stars({ field, c }: { field: Star[]; c: SceneColors }) {
  const glow = c.isNeon ? `drop-shadow(0 0 1.5px ${c.accent})` : "none";
  return (
    <g style={{ filter: glow }}>
      {field.map((s, i) => {
        const big = s.r >= 1;
        return (
          <circle
            key={i}
            cx={s.x}
            cy={s.y}
            r={s.r}
            fill={big ? c.accent : c.starSmall}
            opacity={s.opacity}
            style={{
              animation: `cosmos-twinkle ${s.dur}s ease-in-out ${s.delay}s infinite`,
            }}
          />
        );
      })}
    </g>
  );
}

function Nebula({ c }: { c: SceneColors }) {
  const strong = c.isDark ? 0.22 : 0.16;
  const soft = c.isDark ? 0.14 : 0.1;
  return (
    <>
      <defs>
        <radialGradient id="cosmos-neb-a" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={hexToRgba(c.accent, strong)} />
          <stop offset="100%" stopColor={hexToRgba(c.accent, 0)} />
        </radialGradient>
        <radialGradient id="cosmos-neb-b" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={hexToRgba(c.accent, soft)} />
          <stop offset="100%" stopColor={hexToRgba(c.accent, 0)} />
        </radialGradient>
      </defs>
      <ellipse cx={34} cy={74} rx={70} ry={52} fill="url(#cosmos-neb-a)" />
      <ellipse cx={134} cy={26} rx={56} ry={44} fill="url(#cosmos-neb-b)" />
    </>
  );
}

function MoonScene({ c }: { c: SceneColors }) {
  const cx = 120;
  const cy = 32;
  const r = 17;
  return (
    <>
      {/* moon glow */}
      <defs>
        <radialGradient id="cosmos-moonglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={hexToRgba(c.accent, c.isDark ? 0.45 : 0.3)} />
          <stop offset="100%" stopColor={hexToRgba(c.accent, 0)} />
        </radialGradient>
        <mask id="cosmos-crescent">
          <rect x={0} y={0} width={VW} height={VH} fill="#000" />
          <circle cx={cx} cy={cy} r={r} fill="#fff" />
          <circle cx={cx + 7.5} cy={cy - 2.5} r={r} fill="#000" />
        </mask>
      </defs>
      <circle cx={cx} cy={cy} r={r * 2.1} fill="url(#cosmos-moonglow)" />
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill={c.accent}
        mask="url(#cosmos-crescent)"
        style={{ filter: c.isNeon ? `drop-shadow(0 0 3px ${c.accent})` : "none" }}
      />
    </>
  );
}

function OrbitScene({ c }: { c: SceneColors }) {
  const cx = 80;
  const cy = 50;
  const orbitColor = hexToRgba(c.accent, c.isDark ? 0.35 : 0.3);
  return (
    <>
      <defs>
        <radialGradient id="cosmos-sun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={hexToRgba(c.accent, c.isDark ? 0.55 : 0.35)} />
          <stop offset="100%" stopColor={hexToRgba(c.accent, 0)} />
        </radialGradient>
      </defs>
      {/* orbit ellipses */}
      {PLANETS.map((p, i) => (
        <ellipse
          key={`o${i}`}
          cx={cx}
          cy={cy}
          rx={p.rx}
          ry={p.ry}
          fill="none"
          stroke={orbitColor}
          strokeWidth={0.5}
        />
      ))}
      {/* central star */}
      <circle cx={cx} cy={cy} r={16} fill="url(#cosmos-sun)" />
      <circle
        cx={cx}
        cy={cy}
        r={4.5}
        fill={c.accent}
        style={{ filter: c.isNeon ? `drop-shadow(0 0 3px ${c.accent})` : "none" }}
      />
      {/* planets orbiting along their ellipse */}
      {PLANETS.map((p, i) => {
        const path = `M ${cx - p.rx} ${cy} a ${p.rx} ${p.ry} 0 1 0 ${2 * p.rx} 0 a ${p.rx} ${p.ry} 0 1 0 ${-2 * p.rx} 0`;
        const fill = mix(
          c.accent.slice(1),
          (c.isDark ? c.starSmall : c.accent).slice(1),
          p.shade * 0.6,
        );
        return (
          <circle key={`p${i}`} r={p.size} fill={fill}>
            <animateMotion
              dur={`${p.dur}s`}
              begin={`${-(p.offset / 360) * p.dur}s`}
              repeatCount="indefinite"
              path={path}
            />
          </circle>
        );
      })}
    </>
  );
}

function MeteorScene({ c }: { c: SceneColors }) {
  return (
    <>
      <defs>
        {METEORS.map((_, i) => (
          <linearGradient key={i} id={`cosmos-trail-${i}`} x1="0%" y1="0%" x2="100%" y2="50%">
            <stop offset="0%" stopColor={hexToRgba(c.accent, 0)} />
            <stop offset="100%" stopColor={c.accent} />
          </linearGradient>
        ))}
      </defs>
      {METEORS.map((m, i) => (
        <g
          key={i}
          style={{
            opacity: 0,
            animation: `cosmos-meteor ${m.dur}s linear ${m.delay}s infinite`,
            filter: c.isNeon ? `drop-shadow(0 0 2px ${c.accent})` : "none",
          }}
        >
          <line
            x1={m.x - m.len}
            y1={m.y - m.len * 0.5}
            x2={m.x}
            y2={m.y}
            stroke={`url(#cosmos-trail-${i})`}
            strokeWidth={1.1}
            strokeLinecap="round"
          />
          <circle cx={m.x} cy={m.y} r={1.5} fill={c.accent} />
        </g>
      ))}
    </>
  );
}

export function CosmosWidget({ params }: { params: CosmosParams }) {
  const mode = useWidgetColorMode();
  const colors = resolveColors(params.accent, mode);
  const isDark = mode === "dark";
  const isNeon = params.style === "neon";
  const accent = `#${colors.accent}`;

  const c: SceneColors = {
    accent,
    starBig: accent,
    starSmall: isDark ? `#${colors.text}` : `#${colors.textDim}`,
    isDark,
    isNeon,
  };

  const field = params.variant === "orbit" ? STAR_FIELD_SPARSE : STAR_FIELD;

  const caption = params.caption.trim() || defaultCaption(params.locale);
  const captionColor = isNeon ? accent : `#${colors.textDim}`;

  return (
    <WidgetShell params={params}>
      <style>{`
        @keyframes cosmos-twinkle {
          0%, 100% { opacity: var(--o, 1); }
          50% { opacity: 0.2; }
        }
        @keyframes cosmos-meteor {
          0% { opacity: 0; transform: translate(0px, 0px); }
          9% { opacity: 0; transform: translate(0px, 0px); }
          14% { opacity: 1; }
          34% { opacity: 1; transform: translate(60px, 30px); }
          46% { opacity: 0; transform: translate(70px, 35px); }
          100% { opacity: 0; transform: translate(70px, 35px); }
        }
      `}</style>
      <div className="flex flex-col items-center gap-3 w-full px-4">
        <svg
          viewBox={`0 0 ${VW} ${VH}`}
          width="100%"
          style={{ maxWidth: 300, display: "block", overflow: "visible" }}
          role="img"
          aria-label="Cosmos scene"
        >
          <Nebula c={c} />
          <Stars field={field} c={c} />
          {params.variant === "moon" && <MoonScene c={c} />}
          {params.variant === "orbit" && <OrbitScene c={c} />}
          {params.variant === "meteor" && <MeteorScene c={c} />}
        </svg>

        {params.showCaption && (
          <span
            className="text-xs tracking-[0.22em] uppercase"
            style={{
              color: captionColor,
              textShadow: "var(--w-text-shadow)",
              opacity: isNeon ? 0.85 : 0.75,
            }}
          >
            {isNeon ? `[ ${caption} ]` : caption}
          </span>
        )}
      </div>
    </WidgetShell>
  );
}
