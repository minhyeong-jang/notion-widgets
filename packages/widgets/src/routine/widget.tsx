"use client";

import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { resolveColors } from "@nw/widget-core";
import { WidgetShell } from "../widget-shell";
import { useWidgetColorMode } from "../color-mode-context";
import {
  parseEvents,
  formatTime,
  getNowLabel,
  type RoutineParams,
  type RoutineEvent,
} from "./schema";

function hexToRgba(hex: string, opacity: number): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${opacity})`;
}

type Status = "past" | "active" | "upcoming";

export function RoutineWidget({ params }: { params: RoutineParams }) {
  const mode = useWidgetColorMode();
  const colors = resolveColors(params.accent, mode);
  const isDark = mode === "dark";
  const isNeon = params.style === "neon";
  const isGlass = params.style === "glass";
  const hasCard = params.style === "soft" || params.style === "glass";

  const accent = `#${colors.accent}`;
  const accentBright = `#${colors.accentBright}`;
  const text = `#${colors.text}`;
  const textDim = `#${colors.textDim}`;
  const textFaint = `#${colors.textFaint}`;
  const track = `#${colors.track}`;
  const border = `#${colors.border}`;

  // In neon everything reads in the accent color with a glow.
  const headColor = isNeon ? accent : text;
  const glow = (strength: number): CSSProperties =>
    isNeon ? { textShadow: `0 0 ${strength}px currentColor` } : {};

  const events = parseEvents(params.events, params.hour12);

  // Gate on mount so SSR and first client render match (time-dependent UI).
  const [now, setNow] = useState<{ min: number; label: string } | null>(null);
  useEffect(() => {
    const tick = () => {
      const d = new Date();
      setNow({
        min: d.getHours() * 60 + d.getMinutes(),
        label: formatTime(d.getHours(), d.getMinutes(), params.hour12),
      });
    };
    tick();
    const t = setInterval(tick, 30_000);
    return () => clearInterval(t);
  }, [params.hour12]);

  const trackNow = params.showNow && now !== null;
  let activeIdx = -1;
  if (trackNow) {
    for (let i = 0; i < events.length; i++) {
      if (events[i].minutes <= now!.min) activeIdx = i;
      else break;
    }
  }

  const statusOf = (i: number): Status => {
    if (!trackNow) return "upcoming";
    if (i < activeIdx) return "past";
    if (i === activeIdx) return "active";
    return "upcoming";
  };

  const timeColor = (s: Status) =>
    isNeon ? accent : s === "active" ? accentBright : s === "past" ? textFaint : textDim;
  const labelColor = (s: Status) =>
    isNeon
      ? accent
      : s === "active"
        ? text
        : s === "past"
          ? textFaint
          : text;

  const contentStyle: CSSProperties = {
    width: "100%",
    ...(hasCard ? {} : { maxWidth: 420, paddingLeft: 24, paddingRight: 24 }),
  };

  // ---- Header ----------------------------------------------------------
  const header = (
    <div className="flex items-baseline justify-between mb-5" style={{ gap: 12 }}>
      <h1
        className="font-semibold tracking-tight truncate"
        style={{ fontSize: 17, color: headColor, ...glow(10) }}
      >
        {params.title}
      </h1>
      {trackNow && (
        <div className="flex items-center gap-1.5 shrink-0">
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              backgroundColor: accent,
              boxShadow: `0 0 0 3px ${hexToRgba(accent, 0.18)}${isNeon ? `, 0 0 8px ${accent}` : ""}`,
            }}
          />
          <span
            className="font-medium tabular-nums"
            style={{ fontSize: 12, color: isNeon ? accent : accentBright, ...glow(6) }}
          >
            {getNowLabel(params.locale)} {now!.label}
          </span>
        </div>
      )}
    </div>
  );

  // ---- Empty state -----------------------------------------------------
  if (events.length === 0) {
    return (
      <WidgetShell params={params}>
        <div style={contentStyle}>
          {header}
          <p style={{ fontSize: 14, color: textFaint }}>No events yet.</p>
        </div>
      </WidgetShell>
    );
  }

  // ---- Timeline variant ------------------------------------------------
  const renderTimeline = () => (
    <div style={contentStyle}>
      {header}
      <div>
        {events.map((ev, i) => {
          const s = statusOf(i);
          const topFilled = trackNow && i <= activeIdx;
          const bottomFilled = trackNow && i < activeIdx;
          const isActive = s === "active";
          return (
            <div key={i} className="flex" style={{ minHeight: 40 }}>
              {/* Time column */}
              <div
                className="tabular-nums text-right shrink-0 pt-0.5"
                style={{ width: params.hour12 ? 76 : 62, whiteSpace: "nowrap", fontSize: 12.5, color: timeColor(s), ...glow(5), fontWeight: isActive ? 600 : 400 }}
              >
                {ev.time}
              </div>
              {/* Rail + dot column */}
              <div className="relative shrink-0" style={{ width: 28 }}>
                {/* top segment */}
                {i > 0 && (
                  <span
                    className="absolute"
                    style={{
                      left: "50%",
                      top: 0,
                      height: "50%",
                      width: 2,
                      marginLeft: -1,
                      backgroundColor: topFilled ? accent : track,
                      boxShadow: isNeon && topFilled ? `0 0 6px ${accent}` : undefined,
                    }}
                  />
                )}
                {/* bottom segment */}
                {i < events.length - 1 && (
                  <span
                    className="absolute"
                    style={{
                      left: "50%",
                      top: "50%",
                      bottom: 0,
                      width: 2,
                      marginLeft: -1,
                      backgroundColor: bottomFilled ? accent : track,
                      boxShadow: isNeon && bottomFilled ? `0 0 6px ${accent}` : undefined,
                    }}
                  />
                )}
                {/* dot */}
                <span
                  className="absolute"
                  style={{
                    left: "50%",
                    top: 7,
                    width: isActive ? 13 : 9,
                    height: isActive ? 13 : 9,
                    marginLeft: isActive ? -6.5 : -4.5,
                    borderRadius: "50%",
                    backgroundColor:
                      s === "upcoming" && !isNeon
                        ? isGlass
                          ? hexToRgba(accent, 0.15)
                          : `#${colors.bg}`
                        : accent,
                    border:
                      s === "upcoming"
                        ? `2px solid ${isNeon ? accent : track}`
                        : `2px solid ${accent}`,
                    boxShadow: isActive
                      ? `0 0 0 4px ${hexToRgba(accent, isDark ? 0.2 : 0.16)}${isNeon ? `, 0 0 10px ${accent}` : ""}`
                      : isNeon
                        ? `0 0 6px ${accent}`
                        : undefined,
                    zIndex: 1,
                  }}
                />
                {isActive && (
                  <span
                    className="absolute"
                    style={{
                      left: "50%",
                      top: 7,
                      width: 13,
                      height: 13,
                      marginLeft: -6.5,
                      borderRadius: "50%",
                      border: `2px solid ${accent}`,
                      animation: "routine-pulse 1.8s ease-out infinite",
                    }}
                  />
                )}
              </div>
              {/* Label column */}
              <div
                className="flex-1 pt-0.5 pb-2.5"
                style={{
                  fontSize: 14,
                  lineHeight: 1.35,
                  color: labelColor(s),
                  fontWeight: isActive ? 600 : 400,
                  ...glow(isActive ? 7 : 4),
                }}
              >
                {ev.label}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  // ---- List variant ----------------------------------------------------
  const renderList = () => (
    <div style={contentStyle}>
      {header}
      <div className="flex flex-col" style={{ gap: 4 }}>
        {events.map((ev, i) => {
          const s = statusOf(i);
          const isActive = s === "active";
          return (
            <div
              key={i}
              className="flex items-center"
              style={{
                gap: 12,
                padding: "7px 10px",
                borderRadius: 10,
                backgroundColor: isActive
                  ? isNeon
                    ? hexToRgba(accent, 0.1)
                    : hexToRgba(accent, isDark ? 0.14 : 0.1)
                  : "transparent",
                borderLeft: `2px solid ${isActive ? accent : "transparent"}`,
                boxShadow: isActive && isNeon ? `0 0 10px ${hexToRgba(accent, 0.3)}` : undefined,
              }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  flexShrink: 0,
                  backgroundColor: s === "upcoming" ? "transparent" : accent,
                  border: `2px solid ${s === "upcoming" ? (isNeon ? accent : track) : accent}`,
                  boxShadow: isActive
                    ? `0 0 0 3px ${hexToRgba(accent, 0.18)}`
                    : isNeon
                      ? `0 0 5px ${accent}`
                      : undefined,
                }}
              />
              <span
                className="tabular-nums shrink-0"
                style={{ width: params.hour12 ? 72 : 58, whiteSpace: "nowrap", fontSize: 12.5, color: timeColor(s), fontWeight: isActive ? 600 : 400, ...glow(5) }}
              >
                {ev.time}
              </span>
              <span
                className="flex-1 truncate"
                style={{ fontSize: 14, color: labelColor(s), fontWeight: isActive ? 600 : 400, ...glow(isActive ? 6 : 4) }}
              >
                {ev.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );

  // ---- Cards variant ---------------------------------------------------
  const renderCards = () => (
    <div style={contentStyle}>
      {header}
      <div className="flex flex-col" style={{ gap: 8 }}>
        {events.map((ev, i) => {
          const s = statusOf(i);
          const isActive = s === "active";
          const cardBg = isGlass
            ? isActive
              ? hexToRgba(accent, isDark ? 0.16 : 0.14)
              : isDark
                ? "rgba(255,255,255,0.05)"
                : "rgba(255,255,255,0.55)"
            : isNeon
              ? isActive
                ? hexToRgba(accent, 0.1)
                : "transparent"
              : isActive
                ? hexToRgba(accent, isDark ? 0.12 : 0.09)
                : isDark
                  ? `#${colors.surface2}`
                  : "#ffffff";
          return (
            <div
              key={i}
              className="flex items-center"
              style={{
                gap: 12,
                padding: "11px 14px",
                borderRadius: 12,
                backgroundColor: cardBg,
                border: `1px solid ${isActive ? accent : isNeon ? hexToRgba(accent, 0.3) : border}`,
                boxShadow: isActive
                  ? isNeon
                    ? `0 0 14px ${hexToRgba(accent, 0.35)}`
                    : `0 4px 14px ${hexToRgba(accent, isDark ? 0.18 : 0.14)}`
                  : isGlass
                    ? isDark
                      ? "0 2px 10px rgba(0,0,0,0.2)"
                      : "0 2px 10px rgba(0,0,0,0.05)"
                    : undefined,
                opacity: s === "past" ? 0.6 : 1,
                backdropFilter: isGlass ? "blur(8px)" : undefined,
                WebkitBackdropFilter: isGlass ? "blur(8px)" : undefined,
              }}
            >
              <div
                className="flex flex-col items-center justify-center shrink-0 tabular-nums"
                style={{
                  minWidth: 50,
                  color: isNeon ? accent : isActive ? accentBright : accent,
                  ...glow(6),
                }}
              >
                <span style={{ fontSize: 15, fontWeight: 600, lineHeight: 1.1 }}>
                  {ev.time.split(" ")[0]}
                </span>
                {params.hour12 && ev.time.includes(" ") && (
                  <span style={{ fontSize: 10, opacity: 0.75, letterSpacing: 0.5 }}>
                    {ev.time.split(" ")[1]}
                  </span>
                )}
              </div>
              <span
                style={{
                  width: 1,
                  alignSelf: "stretch",
                  backgroundColor: isActive ? hexToRgba(accent, 0.5) : isNeon ? hexToRgba(accent, 0.25) : border,
                }}
              />
              <span
                className="flex-1 truncate"
                style={{ fontSize: 14, color: labelColor(s), fontWeight: isActive ? 600 : 500, ...glow(isActive ? 6 : 4) }}
              >
                {ev.label}
              </span>
              {isActive && (
                <span
                  className="shrink-0 font-semibold uppercase tracking-wide"
                  style={{
                    fontSize: 9,
                    padding: "2px 7px",
                    borderRadius: 999,
                    color: isNeon ? accent : `#${colors.btnText}`,
                    backgroundColor: isNeon ? "transparent" : accent,
                    border: isNeon ? `1px solid ${accent}` : "none",
                    ...glow(6),
                  }}
                >
                  {getNowLabel(params.locale)}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <WidgetShell params={params}>
      <style>{`
        @keyframes routine-pulse {
          0% { transform: scale(1); opacity: 0.7; }
          70% { transform: scale(2.1); opacity: 0; }
          100% { transform: scale(2.1); opacity: 0; }
        }
      `}</style>
      {params.variant === "list"
        ? renderList()
        : params.variant === "cards"
          ? renderCards()
          : renderTimeline()}
    </WidgetShell>
  );
}
