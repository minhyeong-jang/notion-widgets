import { z } from "zod";

const booleanStr = z.enum(["true", "false"]).transform((v) => v === "true");

export const trendSchema = z.object({
  style: z.string().default("minimal"),
  accent: z.string().default("green"),
  variant: z.enum(["area", "line", "stepped"]).catch("area"),
  // Comma-separated numbers, e.g. "4,7,5,9,8,12,10,14".
  data: z.string().default("4,7,5,9,8,12,10,14"),
  label: z.string().default("Trend"),
  unit: z.string().default(""),
  showValue: booleanStr.default("true"),
});

export type TrendParams = z.infer<typeof trendSchema>;

export const trendDefaults: TrendParams = trendSchema.parse({});
