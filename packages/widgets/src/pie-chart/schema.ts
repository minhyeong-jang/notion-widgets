import { z } from "zod";

const booleanStr = z
  .union([z.boolean(), z.enum(["true", "false"])])
  .transform((v) => v === true || v === "true");

export const pieChartSchema = z.object({
  style: z.string().default("minimal"),
  accent: z.string().default("purple"),
  locale: z.string().default("en-US"),
  /**
   * donut = ring with a hollow center + total,
   * pie = full circle,
   * half = semicircle (gauge-like) breakdown.
   */
  variant: z.enum(["donut", "pie", "half"]).default("donut"),
  /**
   * Slices encoded as `label~value`, joined by `,`.
   * Example: `Work~8,Sleep~7,Leisure~4`.
   */
  data: z.string().default(""),
  /** Optional heading. Empty falls back to a localized sample title. */
  title: z.string().default(""),
  /** Show a legend with per-slice value / percentage. */
  showLegend: booleanStr.default("true"),
  /** Show percentages (instead of raw values) in the legend. */
  showPercent: booleanStr.default("true"),
});

export type PieChartParams = z.infer<typeof pieChartSchema>;

export const pieChartDefaults: PieChartParams = pieChartSchema.parse({});
