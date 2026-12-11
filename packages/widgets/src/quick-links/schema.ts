import { z } from "zod";

const booleanStr = z.enum(["true", "false"]).transform((v) => v === "true");

/**
 * Items are encoded as a single string so the whole widget stays URL-driven:
 *   "🚀 Notion|https://notion.so;📧 Gmail|https://mail.google.com"
 * Each item is `label|url`, items separated by `;`. A leading emoji in the
 * label is used as the tile icon.
 */
export const quickLinksSchema = z.object({
  style: z.string().default("minimal"),
  accent: z.string().default("blue"),
  locale: z.string().default("en-US"),
  /** Visual layout */
  variant: z.enum(["grid", "list", "pills"]).default("grid"),
  /** Heading text; empty falls back to a localized default */
  title: z.string().default(""),
  /** Show the heading row */
  showTitle: booleanStr.default("true"),
  /** Encoded list of links (see note above) */
  items: z
    .string()
    .default(
      "🚀 Notion|https://notion.so;📧 Gmail|https://mail.google.com;📅 Calendar|https://calendar.google.com;🎵 Spotify|https://open.spotify.com;📝 Docs|https://docs.google.com;🐙 GitHub|https://github.com",
    ),
  /** Columns for the grid layout */
  columns: z.enum(["2", "3"]).default("3"),
});

export type QuickLinksParams = z.infer<typeof quickLinksSchema>;

export const quickLinksDefaults: QuickLinksParams = quickLinksSchema.parse({});
