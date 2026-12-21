import { z } from "zod";

const booleanStr = z.enum(["true", "false"]).transform((v) => v === "true");

export const budgetSchema = z.object({
  style: z.string().default("minimal"),
  accent: z.string().default("green"),
  locale: z.string().default("en-US"),
  /** bar: horizontal meter · ring: circular gauge · stat: numbers grid */
  variant: z.enum(["bar", "ring", "stat"]).default("bar"),
  title: z.string().default("This Month"),
  /** How much has been spent so far. */
  spent: z.coerce.number().min(0).default(820),
  /** The spending limit for the period. */
  budget: z.coerce.number().min(1).default(1200),
  /** ISO 4217 currency code (USD, KRW, EUR, …) — rendered as its symbol. */
  currency: z.string().default("USD"),
  /** Period used to compute "days left" and the daily allowance. */
  period: z.enum(["month", "week", "none"]).default("month"),
  /** Show the "days left · per-day" pace line. */
  showPace: booleanStr.default("true"),
  /** Show the title header. */
  showTitle: booleanStr.default("true"),
});

export type BudgetParams = z.infer<typeof budgetSchema>;

export const budgetDefaults: BudgetParams = budgetSchema.parse({});

/** Format an amount as currency (no decimals), with a graceful fallback. */
export function formatMoney(amount: number, currency: string, locale: string): string {
  const code = (currency || "USD").trim().toUpperCase();
  const rounded = Math.round(amount);
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: code,
      maximumFractionDigits: 0,
    }).format(rounded);
  } catch {
    return `${code} ${rounded.toLocaleString(locale)}`;
  }
}

/** Extract a compact currency symbol (e.g. "$", "₩", "€"). */
export function currencySymbol(currency: string, locale: string): string {
  const code = (currency || "USD").trim().toUpperCase();
  try {
    const parts = new Intl.NumberFormat(locale, {
      style: "currency",
      currency: code,
      maximumFractionDigits: 0,
    }).formatToParts(0);
    const raw = parts.find((p) => p.type === "currency")?.value ?? "$";
    const glyph = raw.replace(/[A-Za-z]/g, "").trim();
    return glyph || raw[0] || "$";
  } catch {
    return "$";
  }
}

export interface BudgetStats {
  spent: number;
  budget: number;
  remaining: number;
  over: boolean;
  /** Spent/budget as a percentage, not clamped (can exceed 100). */
  rawPct: number;
  /** Fill percentage clamped to 0–100 for meters. */
  fillPct: number;
  /** Days remaining in the period including today, or null when period = none. */
  daysLeft: number | null;
  /** Remaining budget divided over the days left (0 when over budget). */
  perDay: number | null;
}

function daysInMonth(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
}

export function computeBudget(
  spent: number,
  budget: number,
  period: BudgetParams["period"],
  now: Date,
): BudgetStats {
  const remaining = budget - spent;
  const over = spent > budget;
  const rawPct = budget > 0 ? (spent / budget) * 100 : 0;
  const fillPct = Math.max(0, Math.min(100, rawPct));

  let daysLeft: number | null = null;
  if (period === "month") {
    daysLeft = daysInMonth(now) - now.getDate() + 1;
  } else if (period === "week") {
    // Monday-start week: Mon=0 … Sun=6.
    const idx = (now.getDay() + 6) % 7;
    daysLeft = 7 - idx;
  }

  let perDay: number | null = null;
  if (daysLeft && daysLeft > 0) {
    perDay = remaining > 0 ? remaining / daysLeft : 0;
  }

  return { spent, budget, remaining, over, rawPct, fillPct, daysLeft, perDay };
}
