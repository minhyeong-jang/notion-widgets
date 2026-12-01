import { z } from "zod";

export const fibonacciClockSchema = z.object({
  style: z.string().default("minimal"),
  accent: z.string().default("ocean"),
  locale: z.string().default("en-US"),
  variant: z.enum(["grid", "spiral", "bare"]).default("grid"),
});

export type FibonacciClockParams = z.infer<typeof fibonacciClockSchema>;

export const fibonacciClockDefaults: FibonacciClockParams =
  fibonacciClockSchema.parse({});
