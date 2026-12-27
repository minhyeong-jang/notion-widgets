/**
 * Pure, framework-agnostic password generation + strength estimation.
 * Uses the Web Crypto CSPRNG when available (this is a password tool),
 * falling back to Math.random only where crypto is unavailable.
 */
import { WORDS } from "./words";

export const LOWER = "abcdefghijklmnopqrstuvwxyz";
export const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export const DIGITS = "0123456789";
export const SYMBOLS = "!@#$%^&*-_=+?";

/** Uniform integer in [0, max) via rejection sampling (no modulo bias). */
export function randInt(max: number): number {
  if (max <= 0) return 0;
  const g = typeof globalThis !== "undefined" ? globalThis : undefined;
  const cryptoObj = g && (g as { crypto?: Crypto }).crypto;
  if (cryptoObj && typeof cryptoObj.getRandomValues === "function") {
    const limit = Math.floor(0xffffffff / max) * max;
    const buf = new Uint32Array(1);
    let x: number;
    do {
      cryptoObj.getRandomValues(buf);
      x = buf[0];
    } while (x >= limit);
    return x % max;
  }
  return Math.floor(Math.random() * max);
}

function pickChar(pool: string): string {
  return pool.charAt(randInt(pool.length));
}

export interface StrongOptions {
  length: number;
  upper: boolean;
  numbers: boolean;
  symbols: boolean;
}

export interface MemorableOptions {
  words: number;
  capitalize: boolean;
  numbers: boolean;
  symbols: boolean;
}

export function generateStrong(o: StrongOptions): string {
  const pools: string[] = [LOWER];
  if (o.upper) pools.push(UPPER);
  if (o.numbers) pools.push(DIGITS);
  if (o.symbols) pools.push(SYMBOLS);
  const all = pools.join("");
  const len = Math.max(4, Math.min(64, Math.round(o.length)));

  const chars: string[] = [];
  // Guarantee at least one character from every selected pool.
  for (const p of pools) {
    if (chars.length < len) chars.push(pickChar(p));
  }
  while (chars.length < len) chars.push(pickChar(all));

  // Fisher-Yates shuffle so the guaranteed chars aren't front-loaded.
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}

export function generateMemorable(o: MemorableOptions): string {
  const n = Math.max(2, Math.min(8, Math.round(o.words)));
  const parts: string[] = [];
  for (let i = 0; i < n; i++) {
    let w = WORDS[randInt(WORDS.length)];
    if (o.capitalize) w = w.charAt(0).toUpperCase() + w.slice(1);
    parts.push(w);
  }
  let out = parts.join("-");
  if (o.numbers) out += `-${randInt(90) + 10}`; // a 2-digit number
  if (o.symbols) out += pickChar(SYMBOLS);
  return out;
}

export function entropyStrong(o: StrongOptions): number {
  let pool = LOWER.length;
  if (o.upper) pool += UPPER.length;
  if (o.numbers) pool += DIGITS.length;
  if (o.symbols) pool += SYMBOLS.length;
  const len = Math.max(4, Math.min(64, Math.round(o.length)));
  return len * Math.log2(pool);
}

export function entropyMemorable(o: MemorableOptions): number {
  const n = Math.max(2, Math.min(8, Math.round(o.words)));
  let e = n * Math.log2(WORDS.length);
  if (o.numbers) e += Math.log2(90);
  if (o.symbols) e += Math.log2(SYMBOLS.length);
  return e;
}

export type StrengthKey = "weak" | "fair" | "good" | "strong";

export interface Strength {
  /** 0..3 — number of filled segments is level + 1. */
  level: 0 | 1 | 2 | 3;
  key: StrengthKey;
}

export function strengthFromEntropy(entropy: number): Strength {
  if (entropy < 40) return { level: 0, key: "weak" };
  if (entropy < 58) return { level: 1, key: "fair" };
  if (entropy < 78) return { level: 2, key: "good" };
  return { level: 3, key: "strong" };
}
