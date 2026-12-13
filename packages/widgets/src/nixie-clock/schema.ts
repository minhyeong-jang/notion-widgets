import { z } from "zod";

const booleanStr = z
  .union([z.boolean(), z.enum(["true", "false"])])
  .transform((v) => v === true || v === "true");

export const nixieClockSchema = z.object({
  style: z.string().default("minimal"),
  accent: z.string().default("sunset"),
  // tube = glass tube casing with ghost digits; flat = bare glowing numerals
  variant: z.enum(["tube", "flat"]).default("tube"),
  hour12: booleanStr.default("false"),
  showSeconds: booleanStr.default("true"),
  showDate: booleanStr.default("false"),
  // faint "ghost" cathodes behind the lit digit (classic nixie depth)
  showGhost: booleanStr.default("true"),
  locale: z.string().default("en-US"),
});

export type NixieClockParams = z.infer<typeof nixieClockSchema>;

export const nixieClockDefaults: NixieClockParams = nixieClockSchema.parse({});
