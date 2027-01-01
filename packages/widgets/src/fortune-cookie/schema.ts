import { z } from "zod";

const booleanStr = z.enum(["true", "false"]).transform((v) => v === "true");

export const fortuneCookieSchema = z.object({
  style: z.string().default("minimal"),
  accent: z.string().default("sunset"),
  locale: z.string().default("en-US"),
  /**
   * How the fortune is chosen. Named `pick` — NOT `mode`/`colorMode`,
   * which the embed reserves for dark/light.
   *  - daily: today's fortune, already cracked open
   *  - random: a random fortune, already cracked open (changes on reload)
   *  - tap:    starts closed; tap the cookie to crack it and draw a fortune
   */
  pick: z.enum(["daily", "random", "tap"]).default("tap"),
  /** Show the lucky numbers row under the fortune. */
  showLucky: booleanStr.default("true"),
});

export type FortuneCookieParams = z.infer<typeof fortuneCookieSchema>;

export const fortuneCookieDefaults: FortuneCookieParams = fortuneCookieSchema.parse({});
