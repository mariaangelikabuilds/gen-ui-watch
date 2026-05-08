# Generative UI Watch

A live demo of an agent that ships its own UI per turn. Type one ambiguous travel prompt; the interface shape-shifts through a form, table, map, calendar, and summary, animated with View Transitions.

![demo](./public/demo.gif)

**Live:** [gen-ui-watch.vercel.app](https://gen-ui-watch.vercel.app)

## Why

Chatbots were a UI mistake. Most agent surfaces ship a chat shell because it's the easiest container, not because it's the right output for the turn. This demo argues the alternative: the interface is the output, not the input.

## How it works

A single textarea. The user types. The agent runs in a multi-step loop with the Vercel AI SDK 5 (`stopWhen: stepCountIs(5)`). A system prompt encodes a deterministic heuristic for which component to render at which point: missing constraints triggers a clarifying form, comparison intent triggers a flight table, location decided triggers a neighborhood map, multi-day plan triggers a day calendar, confirmation triggers a summary card, and an exploratory hotel grid is the default. Each component is a typed Zod tool whose output renders a React component from a controlled registry. Transitions between components use the React 19 `<ViewTransition>` primitive with shared `view-transition-name` attributes on common elements (input, budget chip, POI pins). The reasoning column on the right streams every tool call in Geist Mono. Demo data comes from Duffel test mode (flights), seeded JSON (hotels), Foursquare Places (POIs), and MapLibre + Maptiler (tiles). Five canonical prompts are pre-cached as JSON fixtures so live recording never breaks; anything else hits the live agent path.

## Stack

Next.js 15, React 19, Tailwind v4, shadcn/ui, Vercel AI SDK 5, Zod, Geist, MapLibre GL JS, Duffel API, Foursquare Places, Unsplash API.

## Built with Claude Code

This repo is set up to be built with Claude Code in three sessions across three days. Project memory lives in `CLAUDE.md`. Day-by-day prompts live in `prompts.md`.

```bash
git clone https://github.com/<you>/gen-ui-watch.git
cd gen-ui-watch
cp .env.example .env.local
# fill in OPENAI_API_KEY and DUFFEL_TOKEN at minimum
claude
```

Then in Claude Code:

```
> read CLAUDE.md and prompts.md, then run the Day 1 morning prompt
```

Custom slash commands in `.claude/commands/`:

- `/resume` — re-orient after a context loss
- `/eval` — run the eval harness and report
- `/ship` — pre-deploy checklist

## Run locally

```bash
pnpm install
pnpm dev
```

Open [localhost:3000](http://localhost:3000).

## Environment variables

See `.env.example`. Required: `OPENAI_API_KEY`, `DUFFEL_TOKEN`. Recommended: `ANTHROPIC_API_KEY`, `MAPTILER_KEY`. Optional (skip if hand-seeding): `FOURSQUARE_KEY`, `UNSPLASH_KEY`.

Set `NEXT_PUBLIC_DEMO_MODE=cached` to force fixture replay for the five canonical prompts. Anything else hits the live agent.

## Cached vs live

Five prompts ship as pre-recorded fixtures in `data/cached-runs/`. The demo replays them with realistic inter-arrival delays so the recording is bulletproof. Anything outside that set runs live.

```
plan me a 3-day Tokyo trip under $1500, landing before noon
weekend in Lisbon with my partner, vegetarian, beach access
solo 5 days in Mexico City, $2000, prefer walking neighborhoods
family of 4 to Costa Rica, kid-friendly, 7 nights, no early flights
bachelor party in Berlin, 3 nights, party-late, near nightlife
```

## Evals

```bash
pnpm eval
```

Runs the agent against 20 hand-labeled prompts in `evals/prompts.jsonl`. Reports first-tool accuracy as a markdown table. CI fails if accuracy drops below 18/20. See `evals/README.md`.

## Keyboard shortcuts

| Key | Action |
|-----|--------|
| `⌘K` | Command palette |
| `j` / `k` | Move selection in tables and grids |
| `↵` | Commit selection |
| `⌘↵` | Submit form |
| `e` | Edit selected calendar block |
| `r` | Rerun current tool with same args |
| `⌘S` | Save current trip |
| `⌘⇧L` | Share (mint public URL) |
| `\` | Toggle reasoning column |
| `?` | Show keyboard overlay |

## Architecture decisions

Short ADRs in `docs/decisions/`:

1. [Vercel AI SDK over CopilotKit](./docs/decisions/0001-stack-vercel-ai-sdk.md)
2. [Controlled component registry over open HTML](./docs/decisions/0002-controlled-component-registry.md)
3. [Duffel test mode over Amadeus](./docs/decisions/0003-duffel-test-mode-and-seeded-hotels.md)
4. [React 19 View Transitions over Framer Motion](./docs/decisions/0004-react-19-view-transitions.md)
5. [Keyboard-first interaction model](./docs/decisions/0005-keyboard-first.md)

## Acknowledgements

Photos hotlinked from Unsplash with photographer attribution per [Unsplash API guidelines](https://help.unsplash.com/en/articles/2511245-unsplash-api-guidelines). Map tiles by Maptiler. Flight data from Duffel test mode. Geist fonts by Vercel under SIL OFL 1.1.

## License

Code: MIT (see `LICENSE`). Prompt dataset (`evals/prompts.jsonl`): CC-BY-4.0.
