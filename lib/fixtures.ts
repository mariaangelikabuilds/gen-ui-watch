import "server-only";

import fs from "node:fs";
import path from "node:path";

type FixtureEvent =
  | { t: number; type: "intent"; value: string }
  | { t: number; type: "tool-call"; name: string; args: unknown; toolCallId: string }
  | { t: number; type: "tool-result"; name: string; result: unknown; toolCallId: string }
  | { t: number; type: "text-delta"; value: string };

type Fixture = {
  _meta: { slug: string; prompt: string; recorded_at: string; duration_ms: number; model: string };
  events: FixtureEvent[];
};

const CACHE_DIR = path.join(process.cwd(), "data", "cached-runs");

function listFixtures(): Fixture[] {
  if (!fs.existsSync(CACHE_DIR)) return [];
  return fs
    .readdirSync(CACHE_DIR)
    .filter((f) => f.endsWith(".json") && !f.endsWith(".sample.json"))
    .map((f) => JSON.parse(fs.readFileSync(path.join(CACHE_DIR, f), "utf8")) as Fixture);
}

export function fixtureForPrompt(prompt: string): Fixture | null {
  const norm = prompt.trim().toLowerCase();
  return listFixtures().find((f) => f._meta.prompt.trim().toLowerCase() === norm) ?? null;
}

function encode(obj: unknown): Uint8Array {
  return new TextEncoder().encode(`data: ${JSON.stringify(obj)}\n\n`);
}

export function replayFixture(fixture: Fixture): ReadableStream<Uint8Array> {
  return new ReadableStream({
    async start(controller) {
      let prevT = 0;
      for (const ev of fixture.events) {
        const wait = Math.max(0, ev.t - prevT);
        await new Promise((r) => setTimeout(r, Math.min(1800, wait + jitter())));
        prevT = ev.t;
        if (ev.type === "tool-call") {
          controller.enqueue(
            encode({
              type: "tool-input-available",
              toolCallId: ev.toolCallId,
              toolName: ev.name,
              input: ev.args,
            }),
          );
        } else if (ev.type === "tool-result") {
          controller.enqueue(
            encode({
              type: "tool-output-available",
              toolCallId: ev.toolCallId,
              output: ev.result,
            }),
          );
        } else if (ev.type === "intent") {
          controller.enqueue(encode({ type: "data-intent", data: ev.value }));
        }
      }
      controller.enqueue(encode({ type: "finish" }));
      controller.close();
    },
  });
}

function jitter(): number {
  return 200 + Math.floor(Math.random() * 600);
}
