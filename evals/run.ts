import { readFileSync } from "node:fs";
import { join } from "node:path";

import { generateText, stepCountIs } from "ai";
import { openai } from "@ai-sdk/openai";

import { SYSTEM_PROMPT } from "../lib/system-prompt";
import { TOOLS } from "../lib/tools";

type Row = { prompt: string; expected_first_tool: string };

async function main() {
  const file = readFileSync(join(process.cwd(), "evals", "prompts.jsonl"), "utf8");
  const rows: Row[] = file
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => JSON.parse(l));

  const results: Array<{ row: Row; got: string; pass: boolean }> = [];

  for (const row of rows) {
    const got = await firstTool(row.prompt);
    results.push({ row, got, pass: got === row.expected_first_tool });
  }

  const score = results.filter((r) => r.pass).length;

  console.log("| # | prompt | expected | got | pass |");
  console.log("|---|--------|----------|-----|------|");
  results.forEach((r, i) =>
    console.log(
      `| ${String(i + 1).padStart(2, "0")} | ${truncate(r.row.prompt, 60)} | ${r.row.expected_first_tool} | ${r.got} | ${r.pass ? "✓" : "✗"} |`,
    ),
  );
  console.log(`\nScore: ${score}/${rows.length}`);

  if (score < 18) {
    console.error(`Eval gate failed: ${score} < 18`);
    process.exit(1);
  }
}

async function firstTool(prompt: string): Promise<string> {
  try {
    const result = await generateText({
      model: openai(process.env.OPENAI_MODEL ?? "gpt-4o-mini"),
      system: SYSTEM_PROMPT,
      prompt,
      tools: TOOLS,
      toolChoice: "required",
      stopWhen: stepCountIs(1),
      temperature: 0,
    });
    const call = result.toolCalls?.[0];
    return call?.toolName ?? "—";
  } catch (e) {
    return e instanceof Error ? `error:${e.message.slice(0, 40)}` : "error";
  }
}

function truncate(s: string, n: number) {
  return s.length <= n ? s : `${s.slice(0, n - 1)}…`;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
