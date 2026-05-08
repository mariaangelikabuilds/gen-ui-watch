import { tool } from "ai";
import { z } from "zod";

import { buildItinerary } from "@/lib/data/itinerary";

export const dayCalendarTool = tool({
  description:
    "Build a multi-day calendar itinerary. Use when flights and hotels are picked and the trip spans days.",
  inputSchema: z.object({
    selected_flight_id: z.string(),
    selected_hotel_id: z.string(),
    pace: z.enum(["slow", "balanced", "packed"]).default("balanced"),
    days: z.number().int().min(1).max(14).default(3),
  }),
  execute: async (input) => {
    const itinerary = buildItinerary(input);
    return itinerary;
  },
});
