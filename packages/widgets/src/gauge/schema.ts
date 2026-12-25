import { z } from "zod";

const booleanStr = z
  .union([z.boolean(), z.enum(["true", "false"])])
  .transform((v) => v === true || v === "true");

export const gaugeSchema = z.object({
  style: z.string().default("minimal"),
  accent: z.string().default("blue"),
  locale: z.string().default("en-US"),
  /**
   * arc = 180° semicircle fill,
   * needle = 240° speedometer with ticks + needle,
   * segments = 180° arc split into discrete lit segments.
   */
  variant: z.enum(["arc", "needle", "segments"]).default("arc"),
  /** Current reading. Clamped to [min, max]. */
  value: z.coerce.number().default(68),
  min: z.coerce.number().default(0),
  max: z.coerce.number().default(100),
  /** Caption under the value, e.g. "Progress" or "CPU Load". */
  label: z.string().default(""),
  /** Suffix appended to the value, e.g. "%", "km/h", "GB". */
  unit: z.string().default("%"),
  /** Show the big numeric readout in the center. */
  showValue: booleanStr.default("true"),
});

export type GaugeParams = z.infer<typeof gaugeSchema>;

export const gaugeDefaults: GaugeParams = gaugeSchema.parse({});
