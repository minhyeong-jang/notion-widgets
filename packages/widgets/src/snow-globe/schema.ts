import { z } from "zod";

const booleanStr = z.enum(["true", "false"]).transform((v) => v === "true");

export const snowGlobeSchema = z.object({
  style: z.string().default("minimal"),
  accent: z.string().default("ocean"),
  /** Dome silhouette. */
  variant: z.enum(["classic", "oval", "frameless"]).default("classic"),
  /** What sits inside the globe. */
  scene: z.enum(["trees", "house", "snowman"]).default("trees"),
  /** Engraved caption on the base / under the dome. */
  title: z.string().default("Let it snow"),
  /** Snowfall density. */
  snow: z.enum(["light", "medium", "heavy"]).default("medium"),
  /** Allow tap-to-shake. When off the globe just drifts on its own. */
  interactive: booleanStr.default("true"),
});

export type SnowGlobeParams = z.infer<typeof snowGlobeSchema>;

export const snowGlobeDefaults: SnowGlobeParams = snowGlobeSchema.parse({});
