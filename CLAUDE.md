# CLAUDE.md

This file is project memory for Claude Code. Read it before doing anything in this repo. If a session-level user message conflicts with this file, the user message wins, but pause and confirm.

## What this project is

**Generative UI Watch.** A 3-day portfolio demo defending the thesis that chatbots were a UI mistake. One textarea. One ambiguous travel prompt. The agent emits the right component per turn (form, table, hotel grid, map, calendar, summary card). Transitions use the React 19 `<ViewTransition>` primitive. The reasoning column on the right streams every tool call.

The audience for this repo is recruiters and hiring managers at AI-native and design-engineering shops (Vercel, Linear, Notion, Anthropic, CopilotKit, Replit, Stripe, Figma).

## What I want from you

Ship a working, tasteful demo by end of Day 3. Optimize for the *visible moment in the recording*, not for production correctness. This is a portfolio piece, not a product. Don't add features I didn't ask for. Don't refactor working code. Don't write tutorial-grade comments.

## The non-negotiable rules

1. **No chat sidebar.** There is no message thread. The textarea is the input; components are the output. If you find yourself building a `<MessageList>`, stop and re-read this file.
2. **Dark OKLCH palette only.** Defined in `app/globals.css`. Don't introduce new colors. Don't use the default shadcn slate. Don't use indigo. Don't use the warm-cream Anthropic palette.
3. **Geist Sans for body, Geist Mono for labels and the reasoning column.** Imported from the `geist` npm package. Never swap fonts.
4. **No animation library.** No Framer Motion. No GSAP. No Motion One. Use the React 19 `<ViewTransition>` primitive plus shared `view-transition-name` attributes. This is a deliberate constraint that the LinkedIn post depends on.
5. **No emojis anywhere.** Not in code, not in copy, not in comments, not in commit messages.
6. **No "Made with love" footers, no badge rows, no decorative gradients.**
7. **Keyboard-first.** Every primary action has a binding. See `docs/decisions/0005-keyboard-first.md`.
8. **Honest about test data.** Show a "test mode" badge near every Duffel price. Show photographer attribution on every Unsplash hotel image.

## The stack

- Next.js 15 App Router, React 19, TypeScript strict
- Tailwind v4
- shadcn/ui (default-new theme, then overridden with my OKLCH tokens)
- Vercel AI SDK 5 with `streamText` and `stopWhen: stepCountIs(5)`
- Zod for tool schemas
- MapLibre GL JS + Maptiler dark style (or OpenFreeMap if no key)
- `@duffel/api` for flight data (test mode only)
- `cmdk` for the command palette
- `geist` npm package for fonts

Don't add libraries without asking. Don't pull in lodash, moment, axios, or react-query unless I say so. The AI SDK includes a fetch wrapper; use it.

## The six components

The agent picks one of six tools per turn. The registry in `lib/registry.ts` maps each to a React component. The Zod schema for each tool is in `lib/tools/<name>.ts`.

| Tool | When the agent calls it |
|------|------------------------|
| `clarifying_form` | Prompt is missing dates, party size, or constraints |
| `flight_table` | User has expressed comparison intent |
| `hotel_grid` | Default exploratory state for a known destination |
| `neighborhood_map` | Location decided, user asking about geography |
| `day_calendar` | Multi-day plan with flights/hotels selected |
| `summary_card` | User has confirmed everything ("ship it", "book it") |

The heuristic is encoded in the system prompt at `lib/system-prompt.ts`. It is deterministic, ordered (`if-then` chain), and includes three worked examples.

## File layout

```
app/                    Next.js App Router
  api/agent/route.ts    The streamText endpoint
  page.tsx              The single textarea page
components/
  agent/                Textarea, reasoning column, wrong-shape affordance
  forms/                Clarifying form
  flights/              Flight table + skeleton
  hotels/               Hotel grid + card
  map/                  Neighborhood map (MapLibre)
  calendar/             Day calendar + event blocks
  summary/              Summary card
  keyboard-overlay.tsx  ? key overlay
  ui/                   shadcn primitives
lib/
  registry.ts           Tool-to-component map
  system-prompt.ts      The heuristic
  tools/                Six Zod-typed tool definitions
data/
  hotels.tokyo.json     12 hand-seeded hotels
  places.tokyo.json     Foursquare cache
  cached-runs/          5 pre-recorded fixtures for the demo
evals/
  prompts.jsonl         20 hand-labeled prompts
  run.ts                The eval harness
docs/decisions/         5 ADRs
```

## How I want you to write code

- TypeScript strict. No `any`, no `as unknown as`. If a type is awkward, narrow with a Zod schema.
- Server Components by default. Add `"use client"` only when you need state, refs, or browser APIs.
- Tailwind classes inline. No CSS modules, no styled-components. Use `cn()` from `lib/utils.ts` to merge.
- React Server Actions for mutations. No `/api/` routes for things a Server Action can do.
- No comments explaining what the code does. Comments only for *why* — design decisions, intentional tradeoffs, references to ADRs.
- File names are kebab-case. Component exports are PascalCase. Hooks are `use<Camel>`. Tools are snake_case to match the OpenAI tool-calling convention.
- One component per file. Co-locate types in the same file unless shared.
- Imports: `react` and `next` first, then libraries, then `@/` paths, then relative. One blank line between groups.

## The reasoning column

The right-side panel that streams tool calls. Geist Mono 12px, dimmed `oklch(0.55 0.01 260)` on `oklch(0.20 0.012 260)`, line height 1.6, max width 380px, collapsible with `\` (backslash). Each line is a monospace timestamp, an event kind, and a payload:

```
14:02:01  intent           plan_trip
14:02:01  tool             clarifying_form  (missing: return_date, party_size)
14:02:08  user_input       received → 4 nights, 1 traveler, vegetarian
```

This is the "wait, that's clever" beat in the recording. Treat it as load-bearing.

## Demo mode

`NEXT_PUBLIC_DEMO_MODE` env var:

- `live` (development default) — every run hits OpenAI and the live tool routes
- `cached` (public deployment default) — five canonical prompts replay from `data/cached-runs/`. Anything else falls through to live.

The fixture replayer streams tool parts with realistic inter-arrival delays (200–1800ms randomized) so the recording feels real.

## What is "done"

Day 3, end of day:
- All six components ship and animate.
- Five cached fixtures recorded.
- Eval suite passes 18/20 first-tool accuracy.
- Deployed to Vercel.
- README, ADRs, and `.env.example` clean.
- 90-second video recorded.
- LinkedIn post drafted.

## When you are stuck

- The agent picks the wrong component on a prompt: edit `lib/system-prompt.ts`. Re-run evals. Don't add more tools.
- A View Transition doesn't fire: check that both elements share the same `view-transition-name` and that the state change is wrapped in `startTransition`. React 19 `<ViewTransition>` is in canary; some popstate cases don't animate. The demo is forward-only navigation, so this is acceptable.
- An external API is flaky: use the cached fixture path. Don't add retry logic that wasn't asked for.
- A type error is fighting you: prefer narrowing with a Zod schema over `as`.

## What not to do

- Don't add tests. The eval harness is the test layer for this project.
- Don't add Storybook, Histoire, or any component explorer.
- Don't add i18n.
- Don't add auth.
- Don't add a database. Save trips to local storage; share URLs are server-side via Vercel KV only if Day 4 stretch is reached.
- Don't add analytics. Not even Plausible.
- Don't suggest moving to another stack mid-build.
- Don't write a CONTRIBUTING.md or CODE_OF_CONDUCT.md.
- Don't open a PR with a co-author trailer that names you.

## Tone for commits, comments, and copy

Direct. Short. No marketing voice. No "this elegant solution." Past tense in commits ("add flight table" not "adds flight table"). Reference ADRs by number when relevant ("flight table per ADR-0002").

## When in doubt

Ship the smaller version. Edit later. The post is on Wednesday.
