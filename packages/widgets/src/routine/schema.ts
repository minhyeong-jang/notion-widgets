import { z } from "zod";

const booleanStr = z.enum(["true", "false"]).transform((v) => v === "true");

export const routineSchema = z.object({
  style: z.string().default("minimal"),
  accent: z.string().default("green"),
  locale: z.string().default("en-US"),
  variant: z.enum(["timeline", "list", "cards"]).default("timeline"),
  title: z.string().default("Daily Routine"),
  /**
   * Events encoded as `HH:MM Label` entries joined by `|`.
   * The time (`HH:MM`, 24h) and label are separated by whitespace, `-`, or `=`.
   * Example: `07:00 Wake up|08:30 Workout|09:30 Deep work`.
   */
  events: z
    .string()
    .default(
      "07:00 Wake up & stretch|08:00 Morning workout|09:30 Deep work|12:30 Lunch break|14:00 Meetings|17:00 Review & plan|19:00 Dinner|22:30 Wind down",
    ),
  hour12: booleanStr.default("false"),
  showNow: booleanStr.default("true"),
});

export type RoutineParams = z.infer<typeof routineSchema>;

export const routineDefaults: RoutineParams = routineSchema.parse({});

export interface RoutineEvent {
  /** Minutes since midnight, for ordering and the "now" comparison. */
  minutes: number;
  /** Pre-formatted time string (respects the hour12 flag). */
  time: string;
  label: string;
}

export function formatTime(h: number, min: number, hour12: boolean): string {
  const mm = String(min).padStart(2, "0");
  if (!hour12) return `${String(h).padStart(2, "0")}:${mm}`;
  const period = h >= 12 ? "PM" : "AM";
  let hr = h % 12;
  if (hr === 0) hr = 12;
  return `${hr}:${mm} ${period}`;
}

/** Parse the `HH:MM Label` events param into a sorted list (max 12). */
export function parseEvents(events: string, hour12: boolean): RoutineEvent[] {
  const parsed: RoutineEvent[] = [];
  for (const entry of events.split("|")) {
    const m = entry.trim().match(/^(\d{1,2}):(\d{2})[\s=\-–—]*(.*)$/);
    if (!m) continue;
    const h = Math.min(23, parseInt(m[1], 10));
    const min = Math.min(59, parseInt(m[2], 10));
    const label = m[3].trim().slice(0, 40) || "—";
    parsed.push({ minutes: h * 60 + min, time: formatTime(h, min, hour12), label });
  }
  return parsed.sort((a, b) => a.minutes - b.minutes).slice(0, 12);
}

const NOW_LABELS: Record<string, string> = {
  en: "Now",
  ko: "지금",
  ja: "現在",
  zh: "现在",
  de: "Jetzt",
  fr: "Maintenant",
  es: "Ahora",
};

export function getNowLabel(locale: string): string {
  return NOW_LABELS[locale.slice(0, 2)] ?? NOW_LABELS.en;
}
