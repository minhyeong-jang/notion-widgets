"use client";

import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { resolveColors } from "@nw/widget-core";
import { WidgetShell } from "../widget-shell";
import { useWidgetColorMode } from "../color-mode-context";
import type { NixieClockParams } from "./schema";

const pad = (n: number) => String(n).padStart(2, "0");

// A tall, slightly-condensed numeric face approximating a nixie cathode.
const nixieFont =
  "'DM Serif Display', 'Georgia', 'Times New Roman', ui-serif, serif";

interface TubeTheme {
  variant: "tube" | "flat";
  digitW: number;
  digitH: number;
  fontSize: number;
  glowCss: string;
  glowColor: string;
  litColor: string;
  ghostColor: string;
  showGhost: boolean;
  tubeBg?: string;
  tubeBorder?: string;
  tubeInnerShadow?: string;
  bezelHighlight?: string;
}

function Tube({ digit, theme }: { digit: string; theme: TubeTheme }) {
  const numeralStyle: CSSProperties = {
    fontFamily: nixieFont,
    fontSize: theme.fontSize,
    lineHeight: 1,
    fontWeight: 500,
    color: theme.litColor,
    textShadow: theme.glowCss,
    position: "relative",
    zIndex: 2,
    transition: "color 0.3s ease, text-shadow 0.3s ease",
    fontVariantNumeric: "tabular-nums",
  };

  const inner = (
    <>
      {theme.showGhost && (
        <span
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: nixieFont,
            fontSize: theme.fontSize,
            lineHeight: 1,
            fontWeight: 500,
            color: theme.ghostColor,
            zIndex: 1,
            userSelect: "none",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          8
        </span>
      )}
      <span style={numeralStyle}>{digit}</span>
    </>
  );

  if (theme.variant === "flat") {
    return (
      <div
        style={{
          position: "relative",
          width: theme.digitW,
          height: theme.digitH,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {inner}
      </div>
    );
  }

  // Glass tube casing
  return (
    <div
      style={{
        position: "relative",
        width: theme.digitW,
        height: theme.digitH,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 14,
        background: theme.tubeBg,
        border: `1px solid ${theme.tubeBorder}`,
        boxShadow: theme.tubeInnerShadow,
        overflow: "hidden",
      }}
    >
      {/* curved glass highlight */}
      {theme.bezelHighlight && (
        <span
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 14,
            background: theme.bezelHighlight,
            zIndex: 3,
            pointerEvents: "none",
          }}
        />
      )}
      {inner}
    </div>
  );
}

function Colon({ color, glow, size }: { color: string; glow: string; size: number }) {
  const dot = (
    <span
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        backgroundColor: color,
        boxShadow: `0 0 6px ${glow}, 0 0 12px ${glow}`,
        display: "block",
      }}
    />
  );
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: size * 1.4,
        padding: "0 2px",
        animation: "nw-nixie-colon 1.6s ease-in-out infinite",
      }}
    >
      {dot}
      {dot}
    </div>
  );
}

export function NixieClockWidget({ params }: { params: NixieClockParams }) {
  const mode = useWidgetColorMode();
  const colors = resolveColors(params.accent, mode);
  const isDark = mode === "dark";
  const isNeon = params.style === "neon";

  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  let hours = now ? now.getHours() : 0;
  const minutes = now ? now.getMinutes() : 0;
  const seconds = now ? now.getSeconds() : 0;
  const placeholder = now === null;

  let period = "";
  if (params.hour12) {
    period = hours >= 12 ? "PM" : "AM";
    hours = hours % 12;
    if (hours === 0) hours = 12;
  }

  // Nixie numerals glow; derive everything from the accent so any accent works.
  // accentBright is the lighter accent in dark mode (reads on black) and the
  // darker accent in light mode (reads on white) — ideal for the numeral in both.
  const litColor = `#${colors.accentBright}`;
  // Dark: a lush multi-layer cathode glow. Light: a crisp numeral with only a
  // faint halo so it never looks washed out against a light background.
  const glowColor = isDark
    ? colorWithAlpha(colors.accentBright, 0.75)
    : colorWithAlpha(colors.accent, isNeon ? 0.4 : 0.28);
  const glowCss = isDark
    ? `0 0 6px ${glowColor}, 0 0 16px ${glowColor}, 0 0 30px ${glowColor}`
    : isNeon
      ? `0 0 3px ${glowColor}, 0 0 9px ${glowColor}`
      : `0 0 3px ${glowColor}`;
  // Faint unlit cathodes behind the lit digit — kept very subtle in light mode.
  const ghostColor = colorWithAlpha(colors.accent, isDark ? 0.1 : 0.06);

  // Tube interior reads as a dark-ish glass well in dark mode and a soft
  // neutral inset in light mode (never pure black — keeps light contrast clean).
  const tubeBg = isDark
    ? `radial-gradient(130% 100% at 50% 0%, #${colors.surface2} 0%, #${colors.inset} 70%)`
    : `radial-gradient(130% 100% at 50% 0%, #ffffff 0%, #${colors.inset} 90%)`;
  const tubeBorder = isDark ? `#${colors.borderStrong}` : `#${colors.border}`;
  const tubeInnerShadow = isDark
    ? `inset 0 1px 0 ${colorWithAlpha(colors.accentBright, 0.08)}, inset 0 -10px 24px rgba(0,0,0,0.5)`
    : `inset 0 1px 2px rgba(255,255,255,0.9), inset 0 -8px 18px ${colorWithAlpha(colors.accent, 0.08)}`;
  const bezelHighlight = `linear-gradient(160deg, ${
    isDark ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.6)"
  } 0%, transparent 32%)`;

  const theme: TubeTheme = {
    variant: params.variant,
    digitW: params.variant === "tube" ? 50 : 42,
    digitH: params.variant === "tube" ? 80 : 74,
    fontSize: 58,
    glowCss,
    glowColor,
    litColor,
    ghostColor,
    showGhost: params.showGhost,
    tubeBg,
    tubeBorder,
    tubeInnerShadow,
    bezelHighlight,
  };

  const colonColor = litColor;
  const colonGlow = glowColor;

  const hh = pad(hours);
  const mm = pad(minutes);
  const ss = pad(seconds);

  function digitsOf(s: string) {
    return s.split("").map((d, i) => <Tube key={i} digit={d} theme={theme} />);
  }

  let dateStr = "";
  if (params.showDate && now) {
    try {
      dateStr = now.toLocaleDateString(params.locale, {
        weekday: "short",
        month: "short",
        day: "numeric",
      });
    } catch {
      dateStr = now.toLocaleDateString(undefined, {
        weekday: "short",
        month: "short",
        day: "numeric",
      });
    }
  }

  return (
    <WidgetShell params={params}>
      <style>{`
        @keyframes nw-nixie-colon {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.35; }
        }
      `}</style>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14,
          padding: "16px 18px",
          opacity: placeholder ? 0 : 1,
          transition: "opacity 0.35s ease",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{ display: "flex", gap: 6 }}>{digitsOf(hh)}</div>
          <Colon color={colonColor} glow={colonGlow} size={6} />
          <div style={{ display: "flex", gap: 6 }}>{digitsOf(mm)}</div>
          {params.showSeconds && (
            <>
              <Colon color={colonColor} glow={colonGlow} size={6} />
              <div style={{ display: "flex", gap: 6 }}>{digitsOf(ss)}</div>
            </>
          )}
          {params.hour12 && (
            <span
              style={{
                marginLeft: 6,
                alignSelf: "flex-start",
                marginTop: 6,
                fontSize: 15,
                fontWeight: 700,
                letterSpacing: "0.1em",
                color: litColor,
                textShadow: `0 0 8px ${glowColor}`,
                fontFamily: "ui-monospace, 'SF Mono', monospace",
              }}
            >
              {period}
            </span>
          )}
        </div>

        {params.showDate && (
          <div
            style={{
              fontSize: 13,
              fontWeight: 600,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: `#${colors.textDim}`,
              fontFamily: "ui-monospace, 'SF Mono', monospace",
              textShadow: "var(--w-text-shadow)",
            }}
          >
            {dateStr}
          </div>
        )}
      </div>
    </WidgetShell>
  );
}

// Convert a 6-digit hex (no #) to rgba() with the given alpha.
function colorWithAlpha(hex: string, alpha: number): string {
  const h = hex.replace("#", "").slice(0, 6);
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}
