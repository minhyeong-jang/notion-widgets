import { z } from "zod";

const booleanStr = z.enum(["true", "false"]).transform((v) => v === "true");

export const pixelArtSchema = z.object({
  style: z.string().default("minimal"),
  accent: z.string().default("green"),
  locale: z.string().default("en-US"),
  variant: z.enum(["square", "dot"]).default("square"),
  // Grid dimension (square). Stored as a string for URL friendliness.
  size: z.enum(["8", "12", "16"]).default("12"),
  // Starting pattern seeded when the canvas has no saved state.
  pattern: z.enum(["heart", "diamond", "frame", "checker", "blank"]).default("heart"),
  // "levels" = tapping cycles through accent intensities; "toggle" = on/off.
  paint: z.enum(["levels", "toggle"]).default("levels"),
  // Used in the localStorage key so multiple canvases don't collide.
  label: z.string().default("My Canvas"),
  showLabel: booleanStr.default("true"),
});

export type PixelArtParams = z.infer<typeof pixelArtSchema>;

export const pixelArtDefaults: PixelArtParams = pixelArtSchema.parse({});
