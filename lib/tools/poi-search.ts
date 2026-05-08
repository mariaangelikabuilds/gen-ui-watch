import { tool } from "ai";
import { z } from "zod";

import { neighborhoods } from "@/lib/data/neighborhoods";

export const neighborhoodMapTool = tool({
  description:
    "Show a dark-themed map of neighborhoods. Use when the user is asking about geography, districts, or where to stay.",
  inputSchema: z.object({
    city: z.string(),
    interest: z
      .string()
      .nullable()
      .describe("Interest hint, e.g. 'ramen', 'nightlife'."),
  }),
  execute: async ({ city, interest }) => {
    const list = neighborhoods.filter(
      (n) => n.city.toLowerCase() === city.toLowerCase(),
    );
    return { neighborhoods: list, city, interest };
  },
});
