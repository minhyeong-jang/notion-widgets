/**
 * Fibonacci clock logic.
 *
 * Five squares with Fibonacci side lengths (5, 3, 2, 1, 1) tile an 8×5 grid.
 * - Squares lit for the hour sum to the hour (1–12).
 * - Squares lit for the minute sum to minutes / 5 (rounded).
 * - A square used by both shows the "both" color.
 */

export const SQUARE_VALUES = [5, 3, 2, 1, 1] as const;

export type CellKind = "off" | "hour" | "minute" | "both";

export interface Cell {
  value: number;
  kind: CellKind;
  /** Pixel rect inside the 272×170 viewBox. */
  rect: { x: number; y: number; w: number; h: number };
}

/** Pixel rects aligned to SQUARE_VALUES order, in a 272×170 viewBox. */
const RECTS = [
  { x: 0, y: 0, w: 170, h: 170 }, // 5
  { x: 170, y: 0, w: 102, h: 102 }, // 3
  { x: 170, y: 102, w: 68, h: 68 }, // 2
  { x: 238, y: 102, w: 34, h: 34 }, // 1a
  { x: 238, y: 136, w: 34, h: 34 }, // 1b
] as const;

export const VIEW_W = 272;
export const VIEW_H = 170;

/** Greedy subset of SQUARE_VALUES summing exactly to target (0–12). */
function subsetFor(target: number): boolean[] {
  const take = [false, false, false, false, false];
  let remaining = Math.max(0, Math.min(12, target));
  for (let i = 0; i < SQUARE_VALUES.length; i++) {
    if (SQUARE_VALUES[i] <= remaining) {
      take[i] = true;
      remaining -= SQUARE_VALUES[i];
    }
  }
  return take;
}

export function computeCells(hour24: number, minute: number): Cell[] {
  const h = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const m5 = Math.round(minute / 5); // 0–12
  const H = subsetFor(h);
  const M = subsetFor(m5);
  return SQUARE_VALUES.map((value, i) => {
    const hit = H[i];
    const mit = M[i];
    const kind: CellKind = hit && mit ? "both" : hit ? "hour" : mit ? "minute" : "off";
    return { value, kind, rect: RECTS[i] };
  });
}

interface FibLabels {
  title: string;
  hour: string;
  minute: string;
  both: string;
}

const LABELS: Record<string, FibLabels> = {
  en: { title: "Fibonacci", hour: "Hours", minute: "Minutes", both: "Both" },
  ko: { title: "피보나치 시계", hour: "시간", minute: "분", both: "공통" },
  ja: { title: "フィボナッチ", hour: "時", minute: "分", both: "両方" },
  zh: { title: "斐波那契", hour: "小时", minute: "分钟", both: "共用" },
  de: { title: "Fibonacci", hour: "Stunden", minute: "Minuten", both: "Beide" },
  fr: { title: "Fibonacci", hour: "Heures", minute: "Minutes", both: "Deux" },
  es: { title: "Fibonacci", hour: "Horas", minute: "Minutos", both: "Ambos" },
};

export function getFibLabels(locale: string): FibLabels {
  return LABELS[(locale || "en").slice(0, 2)] ?? LABELS.en;
}
