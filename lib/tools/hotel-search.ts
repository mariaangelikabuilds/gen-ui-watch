import { tool } from "ai";
import { z } from "zod";

import hotels from "@/data/hotels.tokyo.json";

export const hotelGridTool = tool({
  description:
    "Show a curated 6-card hotel grid. Default exploratory state once a destination is known.",
  inputSchema: z.object({
    city: z.string().describe("City name, e.g. Tokyo."),
    neighborhood: z.string().nullable(),
    max_nightly_usd: z.number().int().positive().default(300),
  }),
  execute: async ({ city, neighborhood, max_nightly_usd }) => {
    const filtered = hotels
      .filter(
        (h) =>
          h.city.toLowerCase() === city.toLowerCase() &&
          (!neighborhood ||
            h.neighborhood.toLowerCase() === neighborhood.toLowerCase()) &&
          h.nightly_rate_usd <= max_nightly_usd,
      )
      .slice(0, 6);
    return { hotels: filtered, city, neighborhood, max_nightly_usd };
  },
});
