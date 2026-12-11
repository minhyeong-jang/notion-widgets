"use client";

import type { CSSProperties } from "react";
import { resolveColors } from "@nw/widget-core";
import { WidgetShell } from "../widget-shell";
import { useWidgetColorMode } from "../color-mode-context";
import type { QuickLinksParams } from "./schema";

/* ─── i18n ─── */

function defaultTitle(locale: string): string {
  const lang = locale.slice(0, 2);
  if (lang === "ko") return "바로가기";
  if (lang === "ja") return "ショートカット";
  if (lang === "zh") return "快捷链接";
  if (lang === "es") return "Enlaces";
  if (lang === "fr") return "Liens";
  if (lang === "de") return "Links";
  return "Quick Links";
}

/* ─── parsing ─── */

interface LinkItem {
  icon: string; // emoji or single letter
  label: string;
  url: string;
  hasEmoji: boolean;
}

// Leading emoji (incl. ZWJ sequences and variation selectors).
const LEADING_EMOJI =
  /^(\p{Extended_Pictographic}(‍\p{Extended_Pictographic})*️?|[\u{1F1E6}-\u{1F1FF}]{2})\s*/u;

function normalizeUrl(raw: string): string {
  const u = raw.trim();
  if (!u) return "#";
  if (/^https?:\/\//i.test(u)) return u;
  if (/^(mailto:|tel:)/i.test(u)) return u;
  return `https://${u}`;
}

function parseItems(raw: string): LinkItem[] {
  return raw
    .split(";")
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk) => {
      const sep = chunk.indexOf("|");
      const labelPart = (sep >= 0 ? chunk.slice(0, sep) : chunk).trim();
      const urlPart = sep >= 0 ? chunk.slice(sep + 1) : "";
      const match = labelPart.match(LEADING_EMOJI);
      let icon: string;
      let hasEmoji = false;
      let label: string;
      if (match) {
        icon = match[1];
        hasEmoji = true;
        label = labelPart.slice(match[0].length).trim();
      } else {
        label = labelPart;
        icon = (labelPart.trim()[0] || "•").toUpperCase();
      }
      if (!label) label = urlPart.replace(/^https?:\/\//, "").replace(/\/.*$/, "") || "Link";
      return { icon, label, url: normalizeUrl(urlPart), hasEmoji };
    })
    .slice(0, 9);
}

/* ─── palette ─── */

interface Palette {
  accent: string;
  accentBright: string;
  accentDeep: string;
  accentTint: string;
  text: string;
  textDim: string;
  textFaint: string;
  border: string;
  surface: string;
  isGlass: boolean;
  isDark: boolean;
}

function iconBox(item: LinkItem, p: Palette, size: number): CSSProperties {
  return {
    width: size,
    height: size,
    borderRadius: size * 0.32,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: item.hasEmoji ? size * 0.52 : size * 0.44,
    fontWeight: 700,
    flexShrink: 0,
    background: item.hasEmoji ? p.accentTint : `linear-gradient(135deg, ${p.accent}, ${p.accentBright})`,
    color: item.hasEmoji ? p.text : "#fff",
    border: item.hasEmoji ? `1px solid ${p.accent}33` : "none",
    boxShadow: p.isGlass && !item.hasEmoji ? `0 0 14px ${p.accent}55` : undefined,
    lineHeight: 1,
  };
}

/* ─── Heading ─── */

function Heading({ title, p }: { title: string; p: Palette }) {
  return (
    <div className="flex items-center gap-2 mb-3.5 w-full">
      <span
        className="font-semibold uppercase"
        style={{ fontSize: "0.68rem", letterSpacing: "0.18em", color: p.accent }}
      >
        {title}
      </span>
      <span style={{ flex: 1, height: 1, background: p.border }} />
    </div>
  );
}

/* ─── Grid variant ─── */

function GridVariant({ items, p, columns }: { items: LinkItem[]; p: Palette; columns: number }) {
  return (
    <div
      className="w-full"
      style={{ display: "grid", gridTemplateColumns: `repeat(${columns}, 1fr)`, gap: 10 }}
    >
      {items.map((item, i) => (
        <a
          key={i}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center gap-2 text-center no-underline"
          style={{
            padding: "14px 8px",
            borderRadius: 14,
            background: p.isDark ? `${p.surface}` : "#ffffff",
            border: `1px solid ${p.border}`,
            color: p.text,
            transition: "transform 0.15s ease",
          }}
        >
          <span style={iconBox(item, p, 40)}>{item.icon}</span>
          <span
            className="truncate w-full"
            style={{ fontSize: "0.8rem", fontWeight: 600, color: p.text }}
          >
            {item.label}
          </span>
        </a>
      ))}
    </div>
  );
}

/* ─── List variant ─── */

function ListVariant({ items, p }: { items: LinkItem[]; p: Palette }) {
  return (
    <div className="w-full flex flex-col" style={{ gap: 6 }}>
      {items.map((item, i) => (
        <a
          key={i}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 no-underline"
          style={{
            padding: "8px 12px",
            borderRadius: 11,
            background: p.isDark ? p.surface : "#ffffff",
            border: `1px solid ${p.border}`,
            color: p.text,
          }}
        >
          <span style={iconBox(item, p, 30)}>{item.icon}</span>
          <span className="flex-1 truncate" style={{ fontSize: "0.9rem", fontWeight: 600, color: p.text }}>
            {item.label}
          </span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0, opacity: 0.6 }}>
            <path d="M9 18l6-6-6-6" stroke={p.accent} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
      ))}
    </div>
  );
}

/* ─── Pills variant ─── */

function PillsVariant({ items, p }: { items: LinkItem[]; p: Palette }) {
  return (
    <div className="w-full flex flex-wrap" style={{ gap: 8, justifyContent: "center" }}>
      {items.map((item, i) => (
        <a
          key={i}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 no-underline"
          style={{
            padding: "7px 13px 7px 10px",
            borderRadius: 999,
            background: p.accentTint,
            border: `1px solid ${p.accent}40`,
            color: p.text,
          }}
        >
          <span style={{ fontSize: item.hasEmoji ? "1rem" : "0.8rem", fontWeight: 700, color: item.hasEmoji ? undefined : p.accent, lineHeight: 1 }}>
            {item.icon}
          </span>
          <span style={{ fontSize: "0.85rem", fontWeight: 600, color: p.text }}>{item.label}</span>
        </a>
      ))}
    </div>
  );
}

/* ─── Neon variant (terminal link list) ─── */

function NeonVariant({ items, title, accentColor }: { items: LinkItem[]; title: string; accentColor: string }) {
  const glow: CSSProperties = {
    fontFamily: "'Courier New', 'Lucida Console', monospace",
    color: accentColor,
    textShadow: `0 0 8px ${accentColor}, 0 0 18px ${accentColor}55`,
  };
  const clip = (t: string, n: number) => (t.length > n ? t.slice(0, n - 1) + "…" : t);
  return (
    <div style={{ ...glow, letterSpacing: "0.04em" }} className="flex flex-col items-start gap-[7px] px-7 py-3 w-full max-w-[380px]">
      <div style={{ fontSize: "0.66rem", letterSpacing: "0.26em", opacity: 0.7, marginBottom: 2 }}>
        {`// ${title.toUpperCase()}`}
      </div>
      {items.map((item, i) => (
        <a
          key={i}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="no-underline w-full"
          style={{ ...glow, fontSize: "0.92rem", display: "flex", alignItems: "center", gap: 8 }}
        >
          <span style={{ opacity: 0.55 }}>{`${String(i + 1).padStart(2, "0")}.`}</span>
          <span style={{ fontSize: item.hasEmoji ? "1rem" : undefined }}>{item.hasEmoji ? item.icon : ">"}</span>
          <span style={{ fontWeight: 700 }}>{clip(item.label, 22)}</span>
        </a>
      ))}
    </div>
  );
}

/* ─── Main ─── */

export function QuickLinksWidget({ params }: { params: QuickLinksParams }) {
  const mode = useWidgetColorMode();
  const colors = resolveColors(params.accent, mode);
  const items = parseItems(params.items);
  const title = params.title.trim() || defaultTitle(params.locale);

  const p: Palette = {
    accent: `#${colors.accent}`,
    accentBright: `#${colors.accentBright}`,
    accentDeep: `#${colors.accentDeep}`,
    accentTint: colors.accentTint.startsWith("#") ? colors.accentTint : `#${colors.accentTint}`,
    text: `#${colors.text}`,
    textDim: `#${colors.textDim}`,
    textFaint: `#${colors.textFaint}`,
    border: `#${colors.border}`,
    surface: `#${colors.surface}`,
    isGlass: params.style === "glass",
    isDark: mode === "dark",
  };

  if (params.style === "neon") {
    return (
      <WidgetShell params={params}>
        <NeonVariant items={items} title={title} accentColor={p.accent} />
      </WidgetShell>
    );
  }

  let body;
  if (params.variant === "list") {
    body = <ListVariant items={items} p={p} />;
  } else if (params.variant === "pills") {
    body = <PillsVariant items={items} p={p} />;
  } else {
    body = <GridVariant items={items} p={p} columns={Number(params.columns)} />;
  }

  return (
    <WidgetShell params={params}>
      <div className="flex flex-col items-start px-6 w-full" style={{ maxWidth: 420 }}>
        {params.showTitle && <Heading title={title} p={p} />}
        {body}
      </div>
    </WidgetShell>
  );
}
