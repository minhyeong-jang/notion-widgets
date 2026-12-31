"use client";

import { type CSSProperties } from "react";
import { resolveColors } from "@nw/widget-core";
import { WidgetShell } from "../widget-shell";
import { useWidgetColorMode } from "../color-mode-context";
import { useBatteryLevel } from "./use-battery";
import type { SocialBatteryParams } from "./schema";

const STATUS: Record<string, [number, string][]> = {
  en: [[90, "Fully charged"], [60, "Good to go"], [35, "Running low"], [15, "Low battery"], [0, "Needs a recharge"]],
  ko: [[90, "완전 충전"], [60, "여유 있어요"], [35, "조금 지쳐요"], [15, "방전 임박"], [0, "충전이 필요해요"]],
  ja: [[90, "フル充電"], [60, "元気です"], [35, "少し疲れ気味"], [15, "残りわずか"], [0, "充電が必要"]],
  zh: [[90, "电量充足"], [60, "状态良好"], [35, "有点累了"], [15, "电量不足"], [0, "需要充电"]],
  de: [[90, "Voll geladen"], [60, "Gut dabei"], [35, "Wird knapp"], [15, "Fast leer"], [0, "Muss laden"]],
  fr: [[90, "Pleine charge"], [60, "En forme"], [35, "Ça descend"], [15, "Presque vide"], [0, "À recharger"]],
  es: [[90, "Carga completa"], [60, "Con energía"], [35, "Bajando"], [15, "Casi vacía"], [0, "Hay que cargar"]],
};

const TITLE: Record<string, string> = {
  en: "Social Battery", ko: "소셜 배터리", ja: "ソーシャルバッテリー",
  zh: "社交电量", de: "Social Battery", fr: "Batterie sociale", es: "Batería social",
};

function statusText(level: number, lang: string): string {
  const table = STATUS[lang] ?? STATUS.en;
  for (const [th, label] of table) {
    if (level >= th) return label;
  }
  return table[table.length - 1][1];
}

function BoltIcon({ color, size = 13 }: { color: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} aria-hidden>
      <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" />
    </svg>
  );
}
function MinusIcon({ color }: { color: string }) {
  return (
    <svg width={16} height={16} viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M3 8h10" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
    </svg>
  );
}
function PlusIcon({ color }: { color: string }) {
  return (
    <svg width={16} height={16} viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M8 3v10M3 8h10" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
    </svg>
  );
}

export function SocialBatteryWidget({ params }: { params: SocialBatteryParams }) {
  const mode = useWidgetColorMode();
  const colors = resolveColors(params.accent, mode);

  const storageKey = `nw:social-battery:${(params.label || "me").trim().toLowerCase()}`;
  const { level, change } = useBatteryLevel({
    storageKey,
    period: params.period,
    initial: params.level,
  });

  const accent = `#${colors.accent}`;
  const accentBright = `#${colors.accentBright}`;
  const accentDeep = `#${colors.accentDeep}`;
  const text = `#${colors.text}`;
  const textDim = `#${colors.textDim}`;
  const textFaint = `#${colors.textFaint}`;
  const track = `#${colors.track}`;
  const surface = `#${colors.surface}`;
  const surface2 = `#${colors.surface2}`;
  const inset = `#${colors.inset}`;
  const borderStrong = `#${colors.borderStrong}`;
  const btnText = `#${colors.btnText}`;

  const isNeon = params.style === "neon";
  const isDark = mode === "dark";
  const lang = params.locale.slice(0, 2);
  const title = params.label || TITLE[lang] || TITLE.en;
  const status = statusText(level, lang);
  const charged = level >= 60;

  const shellBg = isNeon ? "transparent" : isDark ? inset : surface2;
  const shellBorder = isNeon ? accent : borderStrong;
  const trackBg = isNeon ? `${accent}18` : track;
  const fillGlow = isNeon ? `0 0 14px ${accent}, inset 0 0 8px ${accentBright}66` : "none";
  const fillBgH = isNeon ? accent : `linear-gradient(90deg, ${accentDeep}, ${accent})`;
  const fillBgV = isNeon ? accent : `linear-gradient(0deg, ${accentDeep}, ${accent})`;
  const nubColor = shellBorder;
  const mono = isNeon ? { fontFamily: "monospace" as const } : undefined;

  // ── caption / readout ──
  const caption = (
    <div
      className="font-semibold"
      style={{
        fontSize: 11,
        letterSpacing: isNeon ? "2px" : "0.12em",
        textTransform: "uppercase",
        color: isNeon ? `${accentBright}cc` : textDim,
        textShadow: isNeon ? "var(--w-text-shadow)" : "none",
        ...mono,
      }}
    >
      {isNeon ? `> ${title}` : title}
    </div>
  );

  const readout = (
    <div className="flex flex-col items-center" style={{ gap: 3 }}>
      <div className="flex items-baseline" style={{ gap: 3 }}>
        <span
          style={{
            fontSize: 38,
            fontWeight: 700,
            lineHeight: 1,
            color: isNeon ? accentBright : text,
            textShadow: isNeon ? "var(--w-text-shadow)" : "none",
            fontVariantNumeric: "tabular-nums",
            letterSpacing: isNeon ? "1px" : "-0.01em",
            ...mono,
          }}
        >
          {level}
        </span>
        <span
          className="font-semibold"
          style={{ fontSize: 16, color: isNeon ? `${accentBright}cc` : textDim, ...mono }}
        >
          %
        </span>
      </div>
      <div className="flex items-center" style={{ gap: 5 }}>
        {charged && <BoltIcon color={isNeon ? accentBright : accent} />}
        <span
          className="font-medium"
          style={{
            fontSize: 12.5,
            color: isNeon ? `${accentBright}aa` : textFaint,
            letterSpacing: "0.02em",
            ...mono,
          }}
        >
          {status}
        </span>
      </div>
    </div>
  );

  const stepBtnStyle: CSSProperties = isNeon
    ? {
        background: "transparent",
        border: `1.5px solid ${accent}88`,
        color: accentBright,
        boxShadow: `0 0 8px ${accent}44, inset 0 0 6px ${accent}22`,
      }
    : {
        background: isDark ? surface2 : "#ffffff",
        border: `1px solid ${borderStrong}`,
        color: textDim,
        boxShadow: isDark ? "none" : "0 1px 3px rgba(0,0,0,0.06)",
      };

  const controls = (
    <div className="flex items-center justify-center" style={{ gap: 12 }}>
      <button
        type="button"
        onClick={() => change(-10)}
        aria-label="Drain 10%"
        className="nw-bbtn inline-flex items-center justify-center"
        style={{ ...stepBtnStyle, width: 40, height: 40, borderRadius: isNeon ? 7 : 12 }}
      >
        <MinusIcon color={isNeon ? accentBright : textDim} />
      </button>
      <button
        type="button"
        onClick={() => change(10)}
        aria-label="Charge 10%"
        className="nw-bbtn nw-bcharge inline-flex items-center justify-center font-semibold"
        style={{
          ...(isNeon
            ? { background: "transparent", border: `1.5px solid ${accent}`, color: accentBright, boxShadow: `0 0 12px ${accent}55, inset 0 0 8px ${accent}22` }
            : { background: accent, border: "none", color: btnText, boxShadow: `0 4px 14px ${accentDeep}44` }),
          gap: 6,
          height: 40,
          padding: "0 16px",
          borderRadius: isNeon ? 7 : 12,
          fontSize: 13,
        }}
      >
        <PlusIcon color={isNeon ? accentBright : btnText} />
      </button>
    </div>
  );

  const styleTag = (
    <style>{`
      .nw-bbtn { cursor: pointer; transition: transform .12s ease, filter .15s ease; }
      .nw-bbtn:hover { filter: brightness(1.08); }
      .nw-bbtn:active { transform: scale(0.93); }
    `}</style>
  );

  // ── Variant: horizontal ──
  if (params.variant === "horizontal") {
    return (
      <WidgetShell params={params}>
        {styleTag}
        <div className="flex flex-col items-center" style={{ gap: 16 }}>
          {caption}
          <div className="flex items-center" style={{ gap: 5 }}>
            <div
              style={{
                width: 210,
                height: 92,
                borderRadius: 18,
                border: `3px solid ${shellBorder}`,
                background: shellBg,
                padding: 8,
                boxSizing: "border-box",
                boxShadow: isNeon ? `0 0 16px ${accent}33` : isDark ? "none" : "0 2px 10px rgba(0,0,0,0.05)",
              }}
            >
              <div
                style={{
                  position: "relative",
                  width: "100%",
                  height: "100%",
                  borderRadius: 10,
                  background: trackBg,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: `${level}%`,
                    minWidth: level > 0 ? 8 : 0,
                    background: fillBgH,
                    borderRadius: 10,
                    boxShadow: fillGlow,
                    transition: "width .3s ease",
                  }}
                />
              </div>
            </div>
            <div style={{ width: 11, height: 36, borderRadius: "0 5px 5px 0", background: nubColor }} />
          </div>
          {readout}
          {controls}
        </div>
      </WidgetShell>
    );
  }

  // ── Variant: vertical ──
  if (params.variant === "vertical") {
    return (
      <WidgetShell params={params}>
        {styleTag}
        <div className="flex items-center" style={{ gap: 26 }}>
          <div className="flex flex-col items-center" style={{ gap: 5 }}>
            <div style={{ width: 34, height: 11, borderRadius: "5px 5px 0 0", background: nubColor }} />
            <div
              style={{
                width: 94,
                height: 172,
                borderRadius: 20,
                border: `3px solid ${shellBorder}`,
                background: shellBg,
                padding: 8,
                boxSizing: "border-box",
                boxShadow: isNeon ? `0 0 16px ${accent}33` : isDark ? "none" : "0 2px 10px rgba(0,0,0,0.05)",
              }}
            >
              <div
                style={{
                  position: "relative",
                  width: "100%",
                  height: "100%",
                  borderRadius: 12,
                  background: trackBg,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    bottom: 0,
                    height: `${level}%`,
                    minHeight: level > 0 ? 8 : 0,
                    background: fillBgV,
                    borderRadius: 12,
                    boxShadow: fillGlow,
                    transition: "height .3s ease",
                  }}
                />
              </div>
            </div>
          </div>
          <div className="flex flex-col items-center" style={{ gap: 16 }}>
            {caption}
            {readout}
            {controls}
          </div>
        </div>
      </WidgetShell>
    );
  }

  // ── Variant: cells ──
  const CELLS = 5;
  const perCell = 100 / CELLS;
  return (
    <WidgetShell params={params}>
      {styleTag}
      <div className="flex flex-col items-center" style={{ gap: 16 }}>
        {caption}
        <div className="flex items-center" style={{ gap: 5 }}>
          <div
            style={{
              display: "flex",
              gap: 6,
              width: 214,
              height: 90,
              borderRadius: 18,
              border: `3px solid ${shellBorder}`,
              background: shellBg,
              padding: 8,
              boxSizing: "border-box",
              boxShadow: isNeon ? `0 0 16px ${accent}33` : isDark ? "none" : "0 2px 10px rgba(0,0,0,0.05)",
            }}
          >
            {Array.from({ length: CELLS }).map((_, i) => {
              const cellStart = i * perCell;
              const fillRatio = Math.max(0, Math.min(1, (level - cellStart) / perCell));
              return (
                <div
                  key={i}
                  style={{
                    position: "relative",
                    flex: 1,
                    height: "100%",
                    borderRadius: 7,
                    background: trackBg,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      left: 0,
                      top: 0,
                      bottom: 0,
                      width: `${fillRatio * 100}%`,
                      background: fillBgH,
                      borderRadius: 7,
                      boxShadow: fillRatio > 0 ? fillGlow : "none",
                      transition: "width .3s ease",
                    }}
                  />
                </div>
              );
            })}
          </div>
          <div style={{ width: 11, height: 34, borderRadius: "0 5px 5px 0", background: nubColor }} />
        </div>
        {readout}
        {controls}
      </div>
    </WidgetShell>
  );
}
