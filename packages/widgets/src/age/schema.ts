import { z } from "zod";

const booleanStr = z.enum(["true", "false"]).transform((v) => v === "true");
const dateStr = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const ageSchema = z.object({
  style: z.string().default("minimal"),
  accent: z.string().default("blue"),
  locale: z.string().default("en-US"),
  /** big: hero age number · ring: progress to next birthday · stats: Y/M/D tiles */
  variant: z.enum(["big", "ring", "stats"]).default("big"),
  /** Birth date to count from (YYYY-MM-DD). */
  birthDate: dateStr.default("2000-01-01"),
  /** Optional label shown above the age (e.g. a name). */
  label: z.string().default(""),
  /** Show the "next birthday in N days" line. */
  showBirthday: booleanStr.default("true"),
  /** Show the total-days-lived line. */
  showTotalDays: booleanStr.default("true"),
});

export type AgeParams = z.infer<typeof ageSchema>;

export const ageDefaults: AgeParams = ageSchema.parse({});
