import { z } from "zod";

export const socialBatterySchema = z.object({
  style: z.string().default("minimal"),
  accent: z.string().default("green"),
  locale: z.string().default("en-US"),
  variant: z.enum(["horizontal", "vertical", "cells"]).default("horizontal"),
  /** Charge level 0–100 (%). */
  level: z.coerce.number().int().min(0).max(100).default(70),
  /** Optional caption shown above the battery (empty → localized default). */
  label: z.string().default(""),
  /** How the saved level is kept: resets each day, or persists until changed. */
  period: z.enum(["daily", "persist"]).default("persist"),
});

export type SocialBatteryParams = z.infer<typeof socialBatterySchema>;

export const socialBatteryDefaults: SocialBatteryParams = socialBatterySchema.parse({});
