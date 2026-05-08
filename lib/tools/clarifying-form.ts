import { tool } from "ai";
import { z } from "zod";

export const clarifyingFormTool = tool({
  description:
    "Ask the user for missing trip constraints. Use when the prompt lacks dates, travelers, dietary, or pace.",
  inputSchema: z.object({
    reason: z
      .string()
      .describe("Short reason the form is needed, e.g. 'missing return_date, party_size'."),
  }),
  execute: async ({ reason }) => ({
    reason,
    fields: {
      dates_known: false,
      travelers_known: false,
      dietary: "",
      pace: "balanced" as const,
    },
  }),
});
