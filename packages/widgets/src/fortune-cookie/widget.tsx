"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { resolveColors, type ResolvedColors } from "@nw/widget-core";
import { WidgetShell } from "../widget-shell";
import { useWidgetColorMode } from "../color-mode-context";
import type { FortuneCookieParams } from "./schema";
import { getFortunes, type Fortune } from "./fortunes";

/* ── helpers ─────────────────────────────────────────────────── */

function dayOfYear(d: Date): number {
  const start = new Date(d.getFullYear(), 0, 0);
  return Math.floor((d.getTime() - start.getTime()) / 86400000);
}

/** Deterministic 6 distinct "lucky numbers" (1..45) from a seed. */
function luckyNumbers(seed: number): number[] {
  let s = (seed * 2654435761 + 12345) >>> 0;
  const next = () => {
    s = (s * 1103515245 + 12345) >>> 0;
    return s / 0xffffffff;
  };
  const pool = new Set<number>();
  while (pool.size < 6) pool.add(1 + Math.floor(next() * 45));
  return [...pool].sort((a, b) => a - b);
}

/* ── cookie artwork ──────────────────────────────────────────── */

// Silhouette of a fortune cookie: two folded peaks dipping in the centre,
// rounded underneath. Drawn in a 200×140 viewBox.
const COOKIE_PATH =
  "M 30 72 C 18 42, 58 28, 86 54 C 95 62, 105 62, 114 54 C 142 28, 182 42, 170 72 C 180 104, 140 122, 100 122 C 60 122, 20 104, 30 72 Z";

function Cookie({
  colors,
  cracked,
  size = 150,
}: {
  colors: ResolvedColors;
  cracked: boolean;
  size?: number;
}) {
  const light = `#${colors.accentBright}`;
  const mid = `#${colors.accent}`;
  const deep = `#${colors.accentDeep}`;
  const gradId = "fc-grad";
  const h = size * 0.7;

  const body = (extra?: React.CSSProperties, clip?: string) => (
    <g clipPath={clip} style={extra}>
      <path d={COOKIE_PATH} fill={`url(#${gradId})`} stroke={deep} strokeWidth={2} />
      {/* top seam / ridge */}
      <path
        d="M 30 72 C 55 60, 80 58, 100 66 C 120 58, 145 60, 170 72"
        fill="none"
        stroke={deep}
        strokeWidth={2}
        strokeLinecap="round"
        opacity={0.55}
      />
      {/* centre fold */}
      <path
        d="M 100 66 C 96 86, 100 104, 100 120"
        fill="none"
        stroke={deep}
        strokeWidth={2}
        strokeLinecap="round"
        opacity={0.4}
      />
      {/* sheen */}
      <path
        d="M 44 62 C 60 50, 78 50, 90 58"
        fill="none"
        stroke={light}
        strokeWidth={3}
        strokeLinecap="round"
        opacity={0.5}
      />
    </g>
  );

  return (
    <svg
      width={size}
      height={h}
      viewBox="0 0 200 140"
      style={{ display: "block", overflow: "visible" }}
      role="img"
      aria-label="fortune cookie"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={light} />
          <stop offset="55%" stopColor={mid} />
          <stop offset="100%" stopColor={deep} />
        </linearGradient>
        <clipPath id="fc-left">
          <rect x="-40" y="-40" width="138" height="220" />
        </clipPath>
        <clipPath id="fc-right">
          <rect x="102" y="-40" width="138" height="220" />
        </clipPath>
      </defs>

      {cracked ? (
        <>
          {body(
            { transform: "translate(-16px, 4px) rotate(-11deg)", transformOrigin: "100px 70px" },
            "url(#fc-left)",
          )}
          {body(
            { transform: "translate(16px, 4px) rotate(11deg)", transformOrigin: "100px 70px" },
            "url(#fc-right)",
          )}
          {/* crumbs */}
          <circle cx="100" cy="126" r="2.4" fill={mid} opacity={0.8} />
          <circle cx="90" cy="132" r="1.8" fill={deep} opacity={0.7} />
          <circle cx="112" cy="131" r="1.6" fill={light} opacity={0.7} />
        </>
      ) : (
        body()
      )}
    </svg>
  );
}

/* ── lucky numbers row ───────────────────────────────────────── */

function LuckyRow({
  seed,
  colors,
  locale,
}: {
  seed: number;
  colors: ResolvedColors;
  locale: string;
}) {
  const nums = useMemo(() => luckyNumbers(seed), [seed]);
  const isKo = locale.startsWith("ko");
  return (
    <div className="flex flex-col items-center" style={{ gap: 7, marginTop: 16 }}>
      <span
        className="text-[10px] font-semibold uppercase"
        style={{ color: `#${colors.textFaint}`, letterSpacing: "1.5px" }}
      >
        {isKo ? "행운의 숫자" : "Lucky Numbers"}
      </span>
      <div className="flex" style={{ gap: 6 }}>
        {nums.map((n) => (
          <span
            key={n}
            className="flex items-center justify-center tabular-nums"
            style={{
              width: 26,
              height: 26,
              borderRadius: "50%",
              fontSize: 11,
              fontWeight: 700,
              color: `#${colors.accent}`,
              backgroundColor: `#${colors.accentTint}`,
              border: `1px solid #${colors.accentDim}`,
            }}
          >
            {n}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ── neon (terminal) variant ─────────────────────────────────── */

function NeonFortune({
  params,
  colors,
  fortune,
  seed,
  opened,
  onCrack,
}: {
  params: FortuneCookieParams;
  colors: ResolvedColors;
  fortune: Fortune;
  seed: number;
  opened: boolean;
  onCrack: () => void;
}) {
  const accent = `#${colors.accent}`;
  const bright = `#${colors.accentBright}`;
  const isKo = params.locale.startsWith("ko");
  const nums = useMemo(() => luckyNumbers(seed), [seed]);

  return (
    <div
      className="mx-auto px-4"
      style={{ fontFamily: "monospace", color: accent, width: "100%", maxWidth: 420 }}
    >
      <style>{`@keyframes fc-blink{0%,49%{opacity:1}50%,100%{opacity:0}}`}</style>
      <div style={{ fontSize: 12, opacity: 0.6, marginBottom: 14 }}>
        <span style={{ opacity: 0.5 }}>$ </span>fortune --open
      </div>

      {!opened ? (
        <button
          onClick={onCrack}
          style={{
            fontFamily: "monospace",
            fontSize: 13,
            color: bright,
            background: "none",
            border: `1px solid ${accent}`,
            borderRadius: 4,
            padding: "10px 16px",
            cursor: "pointer",
            textShadow: `0 0 8px ${accent}`,
            boxShadow: `0 0 16px ${accent}30`,
          }}
        >
          [ {isKo ? "쿠키 깨기" : "crack open"} ]
          <span style={{ animation: "fc-blink 1s step-end infinite", marginLeft: 6 }}>_</span>
        </button>
      ) : (
        <>
          <p
            style={{
              fontSize: 15,
              lineHeight: 1.6,
              color: bright,
              textShadow: `0 0 10px ${accent}`,
            }}
          >
            <span style={{ opacity: 0.5 }}>&gt; </span>
            {fortune.text}
          </p>
          {params.showLucky && (
            <div style={{ fontSize: 12, marginTop: 16, opacity: 0.8, letterSpacing: "1px" }}>
              <span style={{ opacity: 0.55 }}>{isKo ? "행운번호:" : "lucky:"} </span>
              [ {nums.map((n) => String(n).padStart(2, "0")).join(" ")} ]
            </div>
          )}
          {params.pick !== "daily" && (
            <button
              onClick={onCrack}
              style={{
                marginTop: 18,
                fontFamily: "monospace",
                fontSize: 11,
                color: accent,
                background: "none",
                border: "none",
                cursor: "pointer",
                opacity: 0.7,
              }}
            >
              ↻ {isKo ? "다시" : "again"}
            </button>
          )}
        </>
      )}
    </div>
  );
}

/* ── main ────────────────────────────────────────────────────── */

export function FortuneCookieWidget({ params }: { params: FortuneCookieParams }) {
  const mode = useWidgetColorMode();
  const colors = resolveColors(params.accent, mode);
  const fortunes = getFortunes(params.locale);
  const isKo = params.locale.startsWith("ko");

  const dailyIdx = useMemo(
    () => dayOfYear(new Date()) % fortunes.length,
    [fortunes.length],
  );

  // SSR-stable first render (daily index); upgrade to random after mount.
  const [idx, setIdx] = useState(dailyIdx);
  const [opened, setOpened] = useState(params.pick !== "tap");

  useEffect(() => {
    if (params.pick === "random") {
      setIdx(Math.floor(Math.random() * fortunes.length));
    }
  }, [params.pick, fortunes.length]);

  const crack = useCallback(() => {
    setIdx(Math.floor(Math.random() * fortunes.length));
    setOpened(true);
  }, [fortunes.length]);

  const fortune = fortunes[idx];
  const seed = params.pick === "daily" ? dayOfYear(new Date()) : idx + 1;

  /* Neon */
  if (params.style === "neon") {
    return (
      <WidgetShell params={params}>
        <NeonFortune
          params={params}
          colors={colors}
          fortune={fortune}
          seed={seed}
          opened={opened}
          onCrack={crack}
        />
      </WidgetShell>
    );
  }

  /* Minimal / Soft / Glass */
  return (
    <WidgetShell params={params}>
      <div className="flex flex-col items-center text-center px-6" style={{ maxWidth: 400 }}>
        {!opened ? (
          <button
            onClick={crack}
            aria-label={isKo ? "쿠키 깨기" : "Crack open the cookie"}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 18,
            }}
          >
            <Cookie colors={colors} cracked={false} size={158} />
            <span
              className="text-[13px] font-medium"
              style={{ color: `#${colors.textDim}`, textShadow: "var(--w-text-shadow)" }}
            >
              {isKo ? "쿠키를 탭하세요" : "Tap to open"}
            </span>
          </button>
        ) : (
          <>
            <Cookie colors={colors} cracked size={124} />
            <p
              className="text-[15px] font-medium leading-relaxed"
              style={{ color: `#${colors.text}`, textShadow: "var(--w-text-shadow)", marginTop: 14 }}
            >
              {fortune.text}
            </p>
            {params.showLucky && (
              <LuckyRow seed={seed} colors={colors} locale={params.locale} />
            )}
            {params.pick !== "daily" && (
              <button
                onClick={crack}
                className="text-[12px] font-medium"
                style={{
                  marginTop: 18,
                  color: `#${colors.accent}`,
                  background: "none",
                  border: `1px solid #${colors.accentDim}`,
                  borderRadius: 999,
                  padding: "5px 14px",
                  cursor: "pointer",
                }}
              >
                ↻ {isKo ? "하나 더" : "One more"}
              </button>
            )}
          </>
        )}
      </div>
    </WidgetShell>
  );
}
