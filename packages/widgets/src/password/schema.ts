import { z } from "zod";

const booleanStr = z
  .union([z.boolean(), z.enum(["true", "false"])])
  .transform((v) => v === true || v === "true");

export const passwordSchema = z.object({
  style: z.string().default("minimal"),
  accent: z.string().default("green"),
  locale: z.string().default("en-US"),
  variant: z.enum(["strong", "memorable"]).default("strong"),
  /** Character length (strong) / derives word count (memorable). 8–32. */
  length: z.coerce.number().min(8).max(32).catch(16).default(16),
  upper: booleanStr.default("true"),
  numbers: booleanStr.default("true"),
  symbols: booleanStr.default("true"),
});

export type PasswordParams = z.infer<typeof passwordSchema>;

export const passwordDefaults: PasswordParams = passwordSchema.parse({});
