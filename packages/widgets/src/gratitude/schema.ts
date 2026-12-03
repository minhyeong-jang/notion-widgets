import { z } from "zod";

const booleanStr = z.enum(["true", "false"]).transform((v) => v === "true");

export const gratitudeSchema = z.object({
  style: z.string().default("soft"),
  accent: z.string().default("purple"),
  locale: z.string().default("en-US"),
  variant: z.enum(["list", "jar", "card"]).default("list"),
  prompt: z.string().default(""),
  period: z.enum(["daily", "weekly", "persist"]).default("daily"),
  showInput: booleanStr.default("true"),
  saveKey: z.string().default("default"),
});

export type GratitudeParams = z.infer<typeof gratitudeSchema>;

export const gratitudeDefaults: GratitudeParams = gratitudeSchema.parse({});
