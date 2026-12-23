import { z } from "zod";

const booleanStr = z.enum(["true", "false"]).transform((v) => v === "true");

export const radarChartSchema = z.object({
  style: z.string().default("minimal"),
  accent: z.string().default("green"),
  locale: z.string().default("en-US"),
  /** Grid presentation. */
  variant: z.enum(["web", "rings", "minimal"]).default("web"),
  /** Comma-separated axis labels. */
  labels: z.string().default("Speed,Power,Focus,Skill,Stamina,Luck"),
  /** Comma-separated values, aligned to labels. */
  values: z.string().default("80,62,92,70,54,86"),
  /** Full-scale value for each axis. */
  max: z.coerce.number().min(1).default(100),
  title: z.string().default("Stats"),
  showTitle: booleanStr.default("true"),
  /** Print each axis value next to its vertex. */
  showValues: booleanStr.default("false"),
});

export type RadarChartParams = z.infer<typeof radarChartSchema>;

export const radarChartDefaults: RadarChartParams = radarChartSchema.parse({});
