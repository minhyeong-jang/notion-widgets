import { z } from "zod";

const booleanStr = z.enum(["true", "false"]).transform((v) => v === "true");

export const yearDotsSchema = z.object({
  style: z.string().default("minimal"),
  accent: z.string().default("green"),
  locale: z.string().default("en-US"),
  /** Granularity of the grid. */
  variant: z.enum(["days", "weeks", "months"]).default("days"),
  /** Dot shape. */
  shape: z.enum(["circle", "square"]).default("circle"),
  /** Show the header (year + percent). */
  showHeader: booleanStr.default("true"),
  /** Show the footer label (day count / days left). */
  showLabel: booleanStr.default("true"),
});

export type YearDotsParams = z.infer<typeof yearDotsSchema>;

export const yearDotsDefaults: YearDotsParams = yearDotsSchema.parse({});
