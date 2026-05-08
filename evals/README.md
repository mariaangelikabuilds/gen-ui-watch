# Evals

The agent picks one of six components per turn. The eval harness measures whether it picks the right *first* component for an ambiguous prompt.

## Run

```bash
pnpm eval
```

Outputs a markdown table to stdout and writes detailed traces to `evals/results/<timestamp>.json`.

## Dataset

`prompts.jsonl` contains 20 hand-labeled prompts. Each entry:

```json
{"prompt": "<the user's prompt>", "expected_first_tool": "<one of six>"}
```

Expected tools: `clarifying_form`, `flight_table`, `hotel_grid`, `neighborhood_map`, `day_calendar`, `summary_card`.

The dataset is licensed CC-BY-4.0. Attribute the source if you reuse it.

## Methodology

For each prompt, the harness:

1. Calls `streamText` with `temperature: 0` and the production system prompt.
2. Captures the first `tool-call` part emitted.
3. Compares the tool name to `expected_first_tool`.
4. Records pass/fail.

Final score is `correct / total`. Target threshold: 18/20 (90%). CI fails the build below this.

## What this measures

Whether the agent's *component selection* matches a reasonable human's expectation. It does not measure whether the rendered component looks good, whether the data is correct, or whether the user's task got completed. Those are different evals — out of scope here for time reasons.

## What this does not measure

- Quality of generated content inside the chosen component.
- Whether the agent's chain of follow-up tools is sensible.
- Latency.
- Cost per run.

These would each warrant their own eval. The first-tool eval is the one that protects the core thesis: the agent has to pick the right shape on turn one.

## Adding prompts

Append to `prompts.jsonl`. Run the eval. If a new prompt fails on a tool you would have expected, decide whether the heuristic is wrong or the prompt is genuinely ambiguous. Either fix the system prompt or relabel the expected tool.
