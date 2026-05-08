import { tool } from "ai";
import { z } from "zod";

export const summaryCardTool = tool({
  description:
    "Render the final summary card with totals and Save/Share. Use when the user has confirmed (ship it, book it, looks good).",
  inputSchema: z.object({
    title: z.string(),
    flight_id: z.string().nullable(),
    hotel_id: z.string().nullable(),
    days: z.number().int().min(1).max(14),
    total_usd: z.number().int().nonnegative(),
    budget_usd: z.number().int().nonnegative(),
  }),
  execute: async (input) => input,
});
