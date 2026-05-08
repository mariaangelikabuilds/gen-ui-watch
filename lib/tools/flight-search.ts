import { tool } from "ai";
import { z } from "zod";

import { searchFlights } from "@/lib/data/flights";

export const flightTableTool = tool({
  description:
    "Search and compare flights. Use when the user has expressed comparison intent (flights, compare, cheapest, fastest).",
  inputSchema: z.object({
    origin: z.string().describe("3-letter IATA origin, e.g. JFK."),
    destination: z.string().describe("3-letter IATA destination, e.g. NRT."),
    departure_date: z.string().describe("YYYY-MM-DD."),
    return_date: z.string().nullable().describe("YYYY-MM-DD or null."),
    travelers: z.number().int().min(1).max(9),
    max_price_usd: z.number().int().positive(),
  }),
  execute: async (input) => {
    const offers = await searchFlights(input);
    return { offers, query: input };
  },
});
