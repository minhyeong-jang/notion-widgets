import { z } from "zod";

const booleanStr = z
  .union([z.boolean(), z.enum(["true", "false"])])
  .transform((v) => v === true || v === "true");

export const cosmosSchema = z.object({
  style: z.string().default("minimal"),
  accent: z.string().default("green"),
  locale: z.string().default("en-US"),
  variant: z.enum(["moon", "orbit", "meteor"]).default("moon"),
  /** Optional caption; when empty a localized default is shown. */
  caption: z.string().default(""),
  showCaption: booleanStr.default(true),
});

export type CosmosParams = z.infer<typeof cosmosSchema>;

export const cosmosDefaults: CosmosParams = cosmosSchema.parse({});

export function defaultCaption(locale: string): string {
  const lang = locale.slice(0, 2);
  switch (lang) {
    case "ko":
      return "별이 빛나는 밤";
    case "ja":
      return "星降る夜";
    case "zh":
      return "繁星之夜";
    case "de":
      return "Unter den Sternen";
    case "fr":
      return "Sous les étoiles";
    case "es":
      return "Bajo las estrellas";
    default:
      return "Under the stars";
  }
}
