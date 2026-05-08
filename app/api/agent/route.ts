import { streamText, stepCountIs } from "ai";
import { openai } from "@ai-sdk/openai";

import { SYSTEM_PROMPT } from "@/lib/system-prompt";
import { TOOLS } from "@/lib/tools";
import { replayFixture, fixtureForPrompt } from "@/lib/fixtures";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  const { prompt }: { prompt: string } = await req.json();

  const mode = process.env.NEXT_PUBLIC_DEMO_MODE ?? "live";
  if (mode === "cached") {
    const fixture = fixtureForPrompt(prompt);
    if (fixture) {
      return new Response(replayFixture(fixture), {
        headers: { "content-type": "text/event-stream", "x-mode": "cached" },
      });
    }
  }

  const result = streamText({
    model: openai(process.env.OPENAI_MODEL ?? "gpt-4o-mini"),
    system: SYSTEM_PROMPT,
    prompt,
    tools: TOOLS,
    toolChoice: "auto",
    stopWhen: stepCountIs(5),
    temperature: 0,
  });

  return result.toUIMessageStreamResponse();
}
