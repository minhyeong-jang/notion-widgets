"use client";

import { useState, type CSSProperties, type FormEvent } from "react";
import { resolveColors } from "@nw/widget-core";
import { WidgetShell } from "../widget-shell";
import { useWidgetColorMode } from "../color-mode-context";
import type { GratitudeParams } from "./schema";
import { useGratitude } from "./use-gratitude";

/* ─────────────────────────── i18n ─────────────────────────── */

interface GStrings {
  title: string;
  prompt: string;
  placeholder: string;
  add: string;
  empty: string;
  count: (n: number) => string;
  full: string;
}

function strings(locale: string): GStrings {
  const lang = locale.slice(0, 2);
  if (lang === "ko")
    return {
      title: "감사 일기",
      prompt: "오늘 감사한 일은?",
      placeholder: "감사한 일을 적어보세요…",
      add: "추가",
      empty: "오늘의 첫 감사를 기록해보세요 ✨",
      count: (n) => `오늘 ${n}가지`,
      full: "오늘은 가득 찼어요",
    };
  if (lang === "ja")
    return {
      title: "感謝日記",
      prompt: "今日の感謝は？",
      placeholder: "感謝したことを書こう…",
      add: "追加",
      empty: "今日の最初の感謝を書いてみよう ✨",
      count: (n) => `今日 ${n}つ`,
      full: "今日はいっぱいです",
    };
  if (lang === "zh")
    return {
      title: "感恩日记",
      prompt: "今天感恩什么？",
      placeholder: "写下你感恩的事…",
      add: "添加",
      empty: "记录今天的第一份感恩 ✨",
      count: (n) => `今天 ${n} 件`,
      full: "今天已经满了",
    };
  return {
    title: "Gratitude Journal",
    prompt: "What are you grateful for?",
    placeholder: "Write something you're thankful for…",
    add: "Add",
    empty: "Jot down your first gratitude today ✨",
    count: (n) => `${n} today`,
    full: "Full for today",
  };
}

/* ───────────────────────── icons ───────────────────────── */

function HeartIcon({ c, size = 16, filled = true }: { c: string; size?: number; filled?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path
        d="M12 20.7 4.3 13A4.6 4.6 0 0 1 11 6.6l1 1 1-1A4.6 4.6 0 0 1 19.7 13Z"
        fill={filled ? c : "none"}
        stroke={c}
        strokeWidth={filled ? 0 : 1.8}
        strokeLinejoin="round"
      />
    </svg>
  );
}
function PlusIcon({ c, size = 14 }: { c: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none" aria-hidden>
      <path d="M7 2v10M2 7h10" stroke={c} strokeWidth={2.2} strokeLinecap="round" />
    </svg>
  );
}
function CloseIcon({ c, size = 12 }: { c: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" fill="none" aria-hidden>
      <path d="M3 3l6 6M9 3l-6 6" stroke={c} strokeWidth={1.6} strokeLinecap="round" />
    </svg>
  );
}

/* ───────────────────────── shared colors ───────────────────────── */

interface GColors {
  isNeon: boolean;
  accent: string;
  accentBright: string;
  accentTint: string;
  btnText: string;
  text: string;
  textDim: string;
  textFaint: string;
  inset: string;
  track: string;
  border: string;
}

const MONO = "var(--font-geist-mono, ui-monospace, 'SFMono-Regular', Menlo, monospace)";

/* ───────────────────────── input row ───────────────────────── */

function InputRow({
  c,
  s,
  draft,
  setDraft,
  onSubmit,
  atMax,
  align,
}: {
  c: GColors;
  s: GStrings;
  draft: string;
  setDraft: (v: string) => void;
  onSubmit: (e: FormEvent) => void;
  atMax: boolean;
  align: "left" | "center";
}) {
  const inputStyle: CSSProperties = c.isNeon
    ? {
        background: "transparent",
        border: `1.3px solid ${c.accent}66`,
        color: c.accentBright,
        fontFamily: MONO,
        caretColor: c.accentBright,
      }
    : {
        background: c.inset,
        border: `1px solid ${c.border}`,
        color: c.text,
        caretColor: c.accent,
      };

  const btnStyle: CSSProperties = c.isNeon
    ? {
        background: "transparent",
        border: `1.3px solid ${c.accent}`,
        color: c.accentBright,
        boxShadow: `0 0 10px ${c.accent}55, inset 0 0 8px ${c.accent}22`,
      }
    : {
        background: c.accent,
        border: "none",
        color: c.btnText,
        boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
      };

  return (
    <form onSubmit={onSubmit} className="flex items-center w-full" style={{ gap: 8, justifyContent: align === "center" ? "center" : undefined }}>
      <style>{`
        .g-input::placeholder{color:${c.textFaint};opacity:${c.isNeon ? 0.6 : 1};}
        .g-input:focus{outline:none;border-color:${c.accent};box-shadow:0 0 0 3px ${c.accentTint};}
        .g-add{cursor:pointer;transition:transform .12s ease,filter .15s ease,opacity .15s ease;}
        .g-add:hover:not(:disabled){filter:brightness(1.08);}
        .g-add:active:not(:disabled){transform:scale(0.93);}
        .g-add:disabled{opacity:.45;cursor:default;}
      `}</style>
      <input
        className="g-input"
        type="text"
        value={draft}
        maxLength={80}
        disabled={atMax}
        onChange={(e) => setDraft(e.target.value)}
        placeholder={atMax ? s.full : s.placeholder}
        aria-label={s.placeholder}
        style={{
          ...inputStyle,
          flex: 1,
          minWidth: 0,
          fontSize: 13,
          padding: "9px 12px",
          borderRadius: c.isNeon ? 4 : 10,
        }}
      />
      <button
        type="submit"
        className="g-add inline-flex items-center justify-center font-semibold"
        disabled={atMax || !draft.trim()}
        aria-label={s.add}
        title={s.add}
        style={{ ...btnStyle, width: 38, height: 38, borderRadius: c.isNeon ? 4 : 10, flexShrink: 0 }}
      >
        <PlusIcon c={c.isNeon ? c.accentBright : c.btnText} size={15} />
      </button>
    </form>
  );
}

/* ───────────────────────── header ───────────────────────── */

function Header({ title, count, c, s, center }: { title: string; count: number; c: GColors; s: GStrings; center?: boolean }) {
  return (
    <div className="flex items-center w-full" style={{ gap: 8, justifyContent: center ? "center" : "space-between" }}>
      <div className="flex items-center" style={{ gap: 7 }}>
        <HeartIcon c={c.isNeon ? c.accentBright : c.accent} size={16} />
        <span
          style={{
            fontSize: 14,
            fontWeight: 700,
            color: c.isNeon ? c.accentBright : c.text,
            letterSpacing: c.isNeon ? "0.1em" : "0.01em",
            textTransform: c.isNeon ? "uppercase" : undefined,
            fontFamily: c.isNeon ? MONO : undefined,
          }}
        >
          {title}
        </span>
      </div>
      {!center && (
        <span
          style={{
            fontSize: 11,
            fontWeight: 600,
            color: c.isNeon ? c.accentBright : c.accent,
            background: c.isNeon ? "transparent" : c.accentTint,
            border: c.isNeon ? `1px solid ${c.accent}55` : "none",
            padding: "3px 9px",
            borderRadius: 9999,
            fontFamily: c.isNeon ? MONO : undefined,
            whiteSpace: "nowrap",
          }}
        >
          {s.count(count)}
        </span>
      )}
    </div>
  );
}

/* ───────────────────────── delete button ───────────────────────── */

function DeleteBtn({ c, onClick, label }: { c: GColors; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      className="g-del"
      onClick={onClick}
      aria-label={label}
      title={label}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: 18,
        height: 18,
        borderRadius: 9999,
        background: "transparent",
        border: "none",
        cursor: "pointer",
        flexShrink: 0,
      }}
    >
      <CloseIcon c={c.isNeon ? `${c.accentBright}` : c.textFaint} size={11} />
    </button>
  );
}

/* ───────────────────────── main widget ───────────────────────── */

export function GratitudeWidget({ params }: { params: GratitudeParams }) {
  const colorMode = useWidgetColorMode();
  const colors = resolveColors(params.accent, colorMode);
  const s = strings(params.locale);
  const g = useGratitude({ storageKey: `nw-gratitude:${params.saveKey || "default"}`, period: params.period });
  const [draft, setDraft] = useState("");

  const c: GColors = {
    isNeon: params.style === "neon",
    accent: `#${colors.accent}`,
    accentBright: `#${colors.accentBright}`,
    accentTint: colors.accentTint.startsWith("#") ? colors.accentTint : `#${colors.accentTint}`,
    btnText: `#${colors.btnText}`,
    text: `#${colors.text}`,
    textDim: `#${colors.textDim}`,
    textFaint: `#${colors.textFaint}`,
    inset: `#${colors.inset}`,
    track: `#${colors.track}`,
    border: `#${colors.border}`,
  };

  const title = params.prompt.trim() || s.title;
  const prompt = params.prompt.trim() || s.prompt;
  const items = g.items;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    g.add(draft);
    setDraft("");
  };

  const input = params.showInput ? (
    <InputRow
      c={c}
      s={s}
      draft={draft}
      setDraft={setDraft}
      onSubmit={handleSubmit}
      atMax={g.atMax}
      align={params.variant === "list" ? "left" : "center"}
    />
  ) : null;

  const delStyles = (
    <style>{`.g-del{opacity:.4;transition:opacity .15s ease;} .g-del:hover{opacity:1;}`}</style>
  );

  /* ── jar variant ── */
  if (params.variant === "jar") {
    return (
      <WidgetShell params={params}>
        {delStyles}
        <div className="flex flex-col items-center" style={{ gap: 12, width: 280, maxWidth: "100%" }}>
          <Header title={title} count={items.length} c={c} s={s} center />
          <div
            style={{
              position: "relative",
              width: "100%",
              minHeight: 150,
              borderRadius: "14px 14px 26px 26px",
              border: `1.5px solid ${c.isNeon ? `${c.accent}66` : c.border}`,
              background: c.isNeon ? `${c.accent}0d` : c.inset,
              boxShadow: c.isNeon ? `inset 0 0 20px ${c.accent}22` : undefined,
              padding: "16px 14px 14px",
            }}
          >
            {/* jar lid */}
            <div
              style={{
                position: "absolute",
                top: -9,
                left: "50%",
                transform: "translateX(-50%)",
                width: 92,
                height: 12,
                borderRadius: 7,
                background: c.isNeon ? "transparent" : c.accentTint,
                border: `1.5px solid ${c.isNeon ? `${c.accent}66` : c.border}`,
              }}
            />
            {items.length === 0 ? (
              <div
                className="flex items-center justify-center text-center"
                style={{ minHeight: 118, fontSize: 12.5, color: c.textFaint, padding: "0 10px", lineHeight: 1.5, fontFamily: c.isNeon ? MONO : undefined }}
              >
                {s.empty}
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-center" style={{ gap: 7 }}>
                {items.map((item, i) => (
                  <span
                    key={`${i}-${item}`}
                    className="inline-flex items-center"
                    style={{
                      gap: 5,
                      maxWidth: "100%",
                      fontSize: 12.5,
                      fontWeight: 500,
                      color: c.isNeon ? c.accentBright : c.accent,
                      background: c.isNeon ? "transparent" : c.accentTint,
                      border: `1px solid ${c.isNeon ? `${c.accent}66` : "transparent"}`,
                      padding: "5px 9px",
                      borderRadius: 9999,
                      fontFamily: c.isNeon ? MONO : undefined,
                      transform: `rotate(${((i % 3) - 1) * 1.4}deg)`,
                    }}
                  >
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 170 }}>{item}</span>
                    <DeleteBtn c={c} onClick={() => g.remove(i)} label="remove" />
                  </span>
                ))}
              </div>
            )}
          </div>
          {input}
        </div>
      </WidgetShell>
    );
  }

  /* ── card variant ── */
  if (params.variant === "card") {
    return (
      <WidgetShell params={params}>
        {delStyles}
        <div className="flex flex-col items-center text-center" style={{ gap: 14, width: 300, maxWidth: "100%" }}>
          <div className="flex flex-col items-center" style={{ gap: 8 }}>
            <HeartIcon c={c.isNeon ? c.accentBright : c.accent} size={26} />
            <span
              style={{
                fontSize: 15,
                fontWeight: 600,
                color: c.isNeon ? c.accentBright : c.text,
                letterSpacing: c.isNeon ? "0.08em" : undefined,
                textTransform: c.isNeon ? "uppercase" : undefined,
                fontFamily: c.isNeon ? MONO : undefined,
              }}
            >
              {prompt}
            </span>
          </div>

          {items.length === 0 ? (
            <div style={{ fontSize: 12.5, color: c.textFaint, padding: "8px 0", fontFamily: c.isNeon ? MONO : undefined }}>{s.empty}</div>
          ) : (
            <div className="flex flex-col w-full" style={{ gap: 0 }}>
              {items.map((item, i) => (
                <div
                  key={`${i}-${item}`}
                  className="flex items-center justify-center"
                  style={{
                    gap: 8,
                    fontSize: 14,
                    color: c.isNeon ? c.accentBright : c.text,
                    padding: "9px 4px",
                    borderTop: i === 0 ? "none" : `1px solid ${c.isNeon ? `${c.accent}22` : c.track}`,
                    fontFamily: c.isNeon ? MONO : undefined,
                  }}
                >
                  <HeartIcon c={c.isNeon ? c.accentBright : c.accent} size={11} />
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item}</span>
                  <DeleteBtn c={c} onClick={() => g.remove(i)} label="remove" />
                </div>
              ))}
            </div>
          )}

          {items.length > 0 && (
            <span style={{ fontSize: 11, color: c.isNeon ? `${c.accentBright}aa` : c.textDim, fontFamily: c.isNeon ? MONO : undefined }}>
              {s.count(items.length)}
            </span>
          )}

          {input}
        </div>
      </WidgetShell>
    );
  }

  /* ── list variant (default) ── */
  return (
    <WidgetShell params={params}>
      {delStyles}
      <div className="flex flex-col" style={{ gap: 12, width: 290, maxWidth: "100%" }}>
        <Header title={title} count={items.length} c={c} s={s} />

        {items.length === 0 ? (
          <div
            className="flex items-center text-center justify-center"
            style={{ minHeight: 76, fontSize: 12.5, color: c.textFaint, lineHeight: 1.5, fontFamily: c.isNeon ? MONO : undefined }}
          >
            {s.empty}
          </div>
        ) : (
          <div className="flex flex-col" style={{ gap: 6, maxHeight: 180, overflowY: "auto" }}>
            {items.map((item, i) => (
              <div
                key={`${i}-${item}`}
                className="flex items-center"
                style={{
                  gap: 9,
                  fontSize: 13,
                  color: c.isNeon ? c.accentBright : c.text,
                  background: c.isNeon ? "transparent" : c.inset,
                  border: `1px solid ${c.isNeon ? `${c.accent}33` : c.track}`,
                  padding: "8px 10px",
                  borderRadius: c.isNeon ? 4 : 9,
                  fontFamily: c.isNeon ? MONO : undefined,
                }}
              >
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: 9999,
                    background: c.isNeon ? c.accentBright : c.accent,
                    boxShadow: c.isNeon ? `0 0 6px ${c.accent}` : undefined,
                    flexShrink: 0,
                  }}
                />
                <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item}</span>
                <DeleteBtn c={c} onClick={() => g.remove(i)} label="remove" />
              </div>
            ))}
          </div>
        )}

        {input}
      </div>
    </WidgetShell>
  );
}
