import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { streamText, stepCountIs } from "ai";
import { openai } from "@ai-sdk/openai";

import { SYSTEM_PROMPT } from "../lib/system-prompt";
import { TOOLS } from "../lib/tools";

const CANONICAL: Array<{ slug: string; prompt: string }> = [
  {
    slug: "tokyo-3day",
    prompt: "plan me a 3-day Tokyo trip under $1500, landing before noon",
  },
  {
    slug: "lisbon-weekend",
    prompt: "weekend in Lisbon with my partner, vegetarian, beach access",
  },
  {
    slug: "compare-jfk-lhr",
    prompt: "compare flights from JFK to LHR June 12-19 economy 1 adult",
  },
  {
    slug: "shibuya-hotels",
    prompt: "hotels in Shibuya under $200 a night",
  },
  {
    slug: "ship-it",
    prompt: "looks good, ship it",
  },
];

async function main() {
  const dir = join(process.cwd(), "data", "cached-runs");
  mkdirSync(dir, { recursive: true });

  for (const item of CANONICAL) {
    const events: unknown[] = [];
    const start = Date.now();
    events.push({ t: 0, type: "intent", value: "plan_trip" });

    const stream = streamText({
      model: openai(process.env.OPENAI_MODEL ?? "gpt-4o-mini"),
      system: SYSTEM_PROMPT,
      prompt: item.prompt,
      tools: TOOLS,
      toolChoice: "auto",
      stopWhen: stepCountIs(5),
      temperature: 0,
    });

    for await (const chunk of stream.fullStream) {
      const t = Date.now() - start;
      if (chunk.type === "tool-call") {
        events.push({
          t,
          type: "tool-call",
          name: chunk.toolName,
          args: chunk.input,
          toolCallId: chunk.toolCallId,
        });
      } else if (chunk.type === "tool-result") {
        events.push({
          t,
          type: "tool-result",
          name: chunk.toolName,
          result: chunk.output,
          toolCallId: chunk.toolCallId,
        });
      }
    }

    const meta = {
      slug: item.slug,
      prompt: item.prompt,
      recorded_at: new Date().toISOString(),
      duration_ms: Date.now() - start,
      model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
    };
    writeFileSync(
      join(dir, `${item.slug}.json`),
      JSON.stringify({ _meta: meta, events }, null, 2),
    );
    console.log(`  cached ${item.slug} (${meta.duration_ms}ms, ${events.length} events)`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
