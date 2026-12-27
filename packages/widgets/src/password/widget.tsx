"use client";

import { useCallback, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { resolveColors, type ResolvedColors } from "@nw/widget-core";
import { WidgetShell } from "../widget-shell";
import { useWidgetColorMode } from "../color-mode-context";
import type { PasswordParams } from "./schema";
import {
  generateStrong,
  generateMemorable,
  entropyStrong,
  entropyMemorable,
  strengthFromEntropy,
  DIGITS,
  SYMBOLS,
  type Strength,
} from "./generator";

/* ─── color helpers ─── */

function rgbTriplet(hex: string): string {
  const h = hex.replace("#", "");
  return `${parseInt(h.slice(0, 2), 16)}, ${parseInt(h.slice(2, 4), 16)}, ${parseInt(h.slice(4, 6), 16)}`;
}
function rgba(hex: string, alpha: number): string {
  return `rgba(${rgbTriplet(hex)}, ${alpha})`;
}

/* ─── i18n ─── */

type Lang = "en" | "ko" | "ja" | "zh";
const STR: Record<Lang, Record<string, string>> = {
  en: { generate: "Generate", copy: "Copy", copied: "Copied!", weak: "Weak", fair: "Fair", good: "Good", strong: "Strong", title: "Password" },
  ko: { generate: "생성", copy: "복사", copied: "복사됨!", weak: "약함", fair: "보통", good: "좋음", strong: "강력", title: "비밀번호" },
  ja: { generate: "生成", copy: "コピー", copied: "コピー済み", weak: "弱い", fair: "普通", good: "良い", strong: "強力", title: "パスワード" },
  zh: { generate: "生成", copy: "复制", copied: "已复制", weak: "弱", fair: "一般", good: "良好", strong: "强", title: "密码" },
};
function pickLang(locale: string): Lang {
  const l = locale.slice(0, 2);
  return (["en", "ko", "ja", "zh"].includes(l) ? l : "en") as Lang;
}

/* ─── style tokens ─── */

type StyleId = "minimal" | "soft" | "neon" | "glass";

interface Tokens {
  fontFamily: string;
  panel: CSSProperties;
  displayBox: CSSProperties;
  mainColor: string;
  subColor: string;
  mainGlow?: string;
  track: string;
  genBtn: CSSProperties;
  ghostBtn: CSSProperties;
  segOn: string;
}

function getTokens(style: StyleId, isDark: boolean, c: ResolvedColors): Tokens {
  const accent = `#${c.accent}`;
  const accentBright = `#${c.accentBright}`;
  const btnText = `#${c.btnText}`;
  const text = `#${c.text}`;
  const textDim = `#${c.textDim}`;

  if (style === "neon") {
    const border = (a: number) => rgba(c.accent, isDark ? a : Math.min(1, a + 0.22));
    return {
      fontFamily: "var(--font-geist-mono, 'Courier New', monospace)",
      panel: {
        background: isDark ? rgba(c.accent, 0.04) : rgba(c.accent, 0.07),
        border: `1px solid ${border(0.3)}`,
        borderRadius: 8,
        padding: 20,
        boxShadow: isDark
          ? `0 0 28px ${rgba(c.accent, 0.18)}, inset 0 0 20px ${rgba(c.accent, 0.04)}`
          : `0 8px 30px ${rgba(c.accent, 0.12)}`,
      },
      displayBox: {
        background: rgba(c.accent, isDark ? 0.05 : 0.08),
        border: `1px solid ${border(0.2)}`,
        borderRadius: 6,
      },
      mainColor: accentBright,
      subColor: rgba(c.accent, isDark ? 0.6 : 0.85),
      mainGlow: isDark ? `0 0 8px ${rgba(c.accent, 0.8)}` : `0 0 2px ${rgba(c.accent, 0.3)}`,
      track: rgba(c.accent, isDark ? 0.14 : 0.18),
      segOn: accentBright,
      genBtn: {
        background: rgba(c.accent, isDark ? 0.9 : 1),
        color: `#${isDark ? "08100a" : "ffffff"}`,
        border: `1px solid ${accentBright}`,
        boxShadow: isDark ? `0 0 14px ${rgba(c.accent, 0.7)}` : `0 2px 10px ${rgba(c.accent, 0.35)}`,
      },
      ghostBtn: {
        background: rgba(c.accent, isDark ? 0.08 : 0.1),
        color: isDark ? accent : accentBright,
        border: `1px solid ${border(0.35)}`,
        textShadow: isDark ? `0 0 6px ${rgba(c.accent, 0.6)}` : undefined,
      },
    };
  }

  const genBtn: CSSProperties = { background: accent, color: btnText, border: `1px solid ${accent}` };

  if (style === "soft") {
    return {
      fontFamily: "inherit",
      panel: {
        background: isDark ? `#${c.surface2}` : "#ffffff",
        border: isDark ? `1px solid ${rgba("#ffffff", 0.05)}` : `1px solid #${c.borderSoft}`,
        borderRadius: 24,
        padding: 22,
        boxShadow: isDark ? "0 18px 50px rgba(0,0,0,0.45)" : "0 18px 50px rgba(0,0,0,0.10)",
      },
      displayBox: { background: isDark ? rgba("#000000", 0.25) : `#${c.bgSoft}`, borderRadius: 14 },
      mainColor: text,
      subColor: textDim,
      track: isDark ? rgba("#ffffff", 0.08) : `#${c.track}`,
      segOn: accent,
      genBtn,
      ghostBtn: {
        background: isDark ? rgba("#ffffff", 0.06) : `#${c.bgSoft}`,
        color: accent,
        border: `1px solid ${isDark ? rgba("#ffffff", 0.08) : `#${c.border}`}`,
      },
    };
  }

  if (style === "glass") {
    return {
      fontFamily: "inherit",
      panel: {
        background: isDark ? rgba("#ffffff", 0.07) : rgba("#ffffff", 0.55),
        border: `1px solid ${isDark ? rgba("#ffffff", 0.12) : rgba(c.accent, 0.18)}`,
        borderRadius: 22,
        padding: 22,
        backdropFilter: "blur(18px) saturate(180%)",
        WebkitBackdropFilter: "blur(18px) saturate(180%)",
        boxShadow: isDark ? "0 10px 40px rgba(0,0,0,0.35)" : "0 10px 40px rgba(0,0,0,0.10)",
      },
      displayBox: {
        background: isDark ? rgba("#000000", 0.2) : rgba("#ffffff", 0.45),
        border: `1px solid ${isDark ? rgba("#ffffff", 0.08) : rgba("#ffffff", 0.6)}`,
        borderRadius: 14,
      },
      mainColor: text,
      subColor: textDim,
      track: isDark ? rgba("#ffffff", 0.1) : rgba("#000000", 0.08),
      segOn: accent,
      genBtn,
      ghostBtn: {
        background: isDark ? rgba("#ffffff", 0.09) : rgba("#ffffff", 0.6),
        color: accent,
        border: `1px solid ${isDark ? rgba("#ffffff", 0.12) : rgba("#ffffff", 0.7)}`,
      },
    };
  }

  // minimal
  return {
    fontFamily: "inherit",
    panel: {
      background: isDark ? `#${c.surface2}` : "#ffffff",
      border: `1px solid #${c.border}`,
      borderRadius: 18,
      padding: 20,
    },
    displayBox: { background: isDark ? rgba("#000000", 0.2) : `#${c.bgSoft}`, borderRadius: 12 },
    mainColor: text,
    subColor: textDim,
    track: isDark ? rgba("#ffffff", 0.08) : `#${c.track}`,
    segOn: accent,
    genBtn,
    ghostBtn: {
      background: isDark ? rgba("#ffffff", 0.05) : `#${c.bgSoft}`,
      color: accent,
      border: `1px solid #${isDark ? c.borderSoft : c.border}`,
    },
  };
}

/* ─── render the password with per-character-class tinting ─── */

function renderStrong(pw: string, mainColor: string, accent: string, accentBright: string): ReactNode {
  return pw.split("").map((ch, i) => {
    let color = mainColor;
    if (DIGITS.includes(ch)) color = accent;
    else if (SYMBOLS.includes(ch)) color = accentBright;
    return (
      <span key={i} style={{ color }}>
        {ch}
      </span>
    );
  });
}

function renderMemorable(pw: string, mainColor: string, subColor: string, accent: string): ReactNode {
  // Tint hyphen separators and any trailing number/symbol.
  return pw.split(/(-)/).map((seg, i) => {
    if (seg === "-") return <span key={i} style={{ color: subColor }}>-</span>;
    const isNumericTail = /^\d+[^A-Za-z0-9]?$/.test(seg);
    return (
      <span key={i} style={{ color: isNumericTail ? accent : mainColor }}>
        {seg}
      </span>
    );
  });
}

/* ─── widget ─── */

export function PasswordWidget({ params }: { params: PasswordParams }) {
  const mode = useWidgetColorMode();
  const colors = resolveColors(params.accent, mode);
  const isDark = mode === "dark";
  const style = (["minimal", "soft", "neon", "glass"].includes(params.style) ? params.style : "minimal") as StyleId;
  const t = getTokens(style, isDark, colors);
  const T = STR[pickLang(params.locale)];
  const accent = `#${colors.accent}`;
  const accentBright = `#${colors.accentBright}`;

  const isMemorable = params.variant === "memorable";
  // Map the shared "length" knob to a word count; a larger span of words keeps
  // passphrases both memorable and strong (default length 16 → 6 words).
  const wordCount = Math.max(4, Math.min(9, Math.round(params.length / 2.5)));

  const opts = isMemorable
    ? { words: wordCount, capitalize: params.upper, numbers: params.numbers, symbols: params.symbols }
    : { length: params.length, upper: params.upper, numbers: params.numbers, symbols: params.symbols };

  const strength: Strength = isMemorable
    ? strengthFromEntropy(entropyMemorable({ words: wordCount, capitalize: params.upper, numbers: params.numbers, symbols: params.symbols }))
    : strengthFromEntropy(entropyStrong({ length: params.length, upper: params.upper, numbers: params.numbers, symbols: params.symbols }));

  const [password, setPassword] = useState("");
  const [copied, setCopied] = useState(false);

  const regenerate = useCallback(() => {
    setPassword(
      isMemorable
        ? generateMemorable({ words: wordCount, capitalize: params.upper, numbers: params.numbers, symbols: params.symbols })
        : generateStrong({ length: params.length, upper: params.upper, numbers: params.numbers, symbols: params.symbols }),
    );
    setCopied(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMemorable, wordCount, params.length, params.upper, params.numbers, params.symbols]);

  // Generate on the client only (avoids SSR hydration mismatch from randomness)
  // and whenever the generation options change.
  useEffect(() => {
    regenerate();
  }, [regenerate]);

  const handleCopy = useCallback(async () => {
    if (!password) return;
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard API can be blocked in a cross-origin iframe — select the text
      // so the user can copy it manually.
      const el = document.getElementById("nw-pw-value");
      if (el) {
        const range = document.createRange();
        range.selectNodeContents(el);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
    }
  }, [password]);

  const placeholder = isMemorable ? "••••-••••-••••" : "••••••••••••••••";

  return (
    <WidgetShell params={params} bare>
      <div style={{ ...t.panel, width: 340, maxWidth: "100%", fontFamily: t.fontFamily, boxSizing: "border-box" }}>
        {/* Password display */}
        <div
          style={{
            ...t.displayBox,
            padding: "16px 16px",
            minHeight: 64,
            display: "flex",
            alignItems: "center",
            marginBottom: 16,
          }}
        >
          <div
            id="nw-pw-value"
            style={{
              fontFamily: "var(--font-geist-mono, 'Courier New', monospace)",
              fontSize: isMemorable ? 17 : 19,
              fontWeight: style === "neon" ? 700 : 600,
              lineHeight: 1.45,
              letterSpacing: style === "neon" ? "0.02em" : "0.01em",
              wordBreak: "break-all",
              color: t.mainColor,
              textShadow: t.mainGlow,
              width: "100%",
            }}
          >
            {password ? (isMemorable ? renderMemorable(password, t.mainColor, t.subColor, accent) : renderStrong(password, t.mainColor, accent, accentBright)) : (
              <span style={{ color: t.subColor, opacity: 0.7 }}>{placeholder}</span>
            )}
          </div>
        </div>

        {/* Strength meter */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
          <div style={{ display: "flex", gap: 5, flex: 1 }}>
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                style={{
                  height: 6,
                  flex: 1,
                  borderRadius: 3,
                  background: i <= strength.level ? t.segOn : t.track,
                  opacity: i <= strength.level ? 1 : 1,
                  boxShadow: style === "neon" && i <= strength.level ? `0 0 6px ${rgba(colors.accent, 0.6)}` : undefined,
                  transition: "background 0.2s ease",
                }}
              />
            ))}
          </div>
          <span
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: t.subColor,
              minWidth: 44,
              textAlign: "right",
              textShadow: t.mainGlow,
            }}
          >
            {T[strength.key]}
          </span>
        </div>

        {/* Actions */}
        <div style={{ display: "flex", gap: 10 }}>
          <button
            type="button"
            onClick={regenerate}
            aria-label={T.generate}
            style={{
              ...t.genBtn,
              flex: 1,
              height: 46,
              borderRadius: style === "neon" ? 6 : 12,
              fontFamily: t.fontFamily,
              fontSize: 15,
              fontWeight: 700,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 7,
              userSelect: "none",
              WebkitTapHighlightColor: "transparent",
            }}
          >
            <span style={{ fontSize: 17, lineHeight: 1 }}>↻</span>
            {T.generate}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            aria-label={T.copy}
            style={{
              ...t.ghostBtn,
              width: 116,
              height: 46,
              borderRadius: style === "neon" ? 6 : 12,
              fontFamily: t.fontFamily,
              fontSize: 14,
              fontWeight: 600,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              userSelect: "none",
              WebkitTapHighlightColor: "transparent",
              transition: "filter 0.15s ease",
            }}
          >
            {copied ? "✓ " + T.copied : T.copy}
          </button>
        </div>
      </div>
    </WidgetShell>
  );
}
