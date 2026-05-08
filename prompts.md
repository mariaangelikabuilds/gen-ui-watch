# prompts.md

Paste these into Claude Code at the start of each session. Each prompt assumes Claude has read `CLAUDE.md` first. If a session loses context, ask Claude to re-read `CLAUDE.md` before continuing.

---

## Day 1 — 0900 — Scaffolding + first component

```
Read CLAUDE.md. Then scaffold the project.

Create a Next.js 15 App Router app in this directory with:
- React 19, TypeScript strict mode
- Tailwind v4 configured
- shadcn/ui initialized with the default-new theme, then override
  the OKLCH tokens in app/globals.css to:
  --background: oklch(0.18 0.012 260)
  --foreground: oklch(0.92 0.005 260)
  --card: oklch(0.20 0.012 260)
  --border: oklch(0.32 0.02 260)
  --muted: oklch(0.55 0.01 260)
  --accent: oklch(0.78 0.16 78)
  --ring: oklch(0.78 0.16 78)
- Geist Sans and Geist Mono via the `geist` npm package
- Vercel AI SDK 5 (`ai`, `@ai-sdk/openai`, `@ai-sdk/anthropic`)
- Zod 3.25
- shadcn components: button, input, label, card, table, calendar,
  badge, tooltip, radio-group, skeleton, scroll-area, tabs, separator

Build the homepage:
- Single textarea, max-width 720px, centered, with a Geist Mono
  label "01 / prompt" above and three sample prompt chips below
  ("plan me a 3-day Tokyo trip under $1500, landing before noon",
   "weekend in Lisbon with my partner, vegetarian, beach access",
   "solo 5 days in Mexico City, $2000, prefer walking neighborhoods")
- Right-side reasoning column, 380px, collapsible with backslash key,
  Geist Mono 12px, dimmed
- A numeric step indicator across the top
  (01 / prompt, 02 / clarify, 03 / compare, 04 / locate, 05 / schedule, 06 / ship)

Build the agent route at app/api/agent/route.ts:
- Uses streamText from the AI SDK
- Default model: gpt-4o-mini (env fallback to claude-sonnet-4-5)
- stopWhen: stepCountIs(5)
- temperature: 0
- Reads the system prompt from lib/system-prompt.ts (placeholder for now)

Build the first tool, clarifying_form, in lib/tools/clarifying-form.ts:
- Zod input: empty object
- Zod output: {
    dates_known: boolean,
    travelers_known: boolean,
    dietary: string,
    pace: 'slow' | 'balanced' | 'packed'
  }

Build the ClarifyingForm component at components/forms/clarifying-form.tsx:
- shadcn Input, Calendar, RadioGroup, Button
- Submits with ⌘↵
- The first input shares view-transition-name="primary-input"
  with the homepage textarea

Wrap state changes in startTransition. Use the React 19
<ViewTransition> primitive on the root container so the textarea
morphs into the form's first input.

End of session goal: I type "plan me a 3-day Tokyo trip" and press
⌘↵, the agent calls clarifying_form, and the form materializes via
View Transition.

Don't add anything I didn't ask for.
```

---

## Day 1 — 1400 — Flight table + Duffel tool

```
Read CLAUDE.md if you haven't this session. Continue from this morning.

Add a Duffel-powered flight search tool.

Server-side only. Use @duffel/api. Token from env DUFFEL_TOKEN
(test mode, starts with duffel_test_).

Tool name: flight_search.
Zod input: {
  origin: string (3-letter IATA),
  destination: string (3-letter IATA),
  departure_date: string (YYYY-MM-DD),
  return_date: string | null,
  travelers: number,
  max_price_usd: number
}.

Internally:
- duffel.offerRequests.create with one or two slices
- Wait for the response (test mode is fast, no need to poll)
- Return up to 7 offers, sorted by price, mapped to:
  {
    id, airline_name, depart_at, arrive_at, stops,
    duration_minutes, co2_kg, price_usd
  }

Build the FlightTable component:
- shadcn Table
- Columns: Airline, Depart → Arrive, Stops, Duration, CO2, Price
- A small "test mode" badge near the price column (per ADR-0003)
- j/k key bindings move selection
- ↵ commits and triggers a custom event flight:selected
- Selected row's price chip uses
  view-transition-name="trip-budget"
- Designed skeleton: 6 rows with column-aware widths, shimmer in
  oklch(0.24 0.012 260)
- Empty state: "No flights match. Loosen budget?" with a retry
  button that re-runs the agent with a relaxed budget

Add a "wrong shape? ↵ ask differently" affordance in the top-right
of the FlightTable. When pressed, focus returns to the textarea
prefilled with the original prompt + "// " comment line.

Wire flight_search into the registry at lib/registry.ts.

End of session goal: typed prompt → form → live Duffel table with
j/k navigation and the budget chip ready to morph.
```

---

## Day 2 — 0900 — Hotels, map, calendar

```
Read CLAUDE.md if you haven't. Three more tools and components today.

1. hotel_search tool at lib/tools/hotel-search.ts:
   - Reads from data/hotels.tokyo.json
   - Filters by neighborhood and nightly_rate <= max
   - Returns top 6
   - First, generate data/hotels.tokyo.json with 12 hand-seeded
     entries: real Tokyo neighborhoods (Shibuya, Shinjuku, Asakusa,
     Ginza, Roppongi, Shimokitazawa), real lat/lng, plausible names
     ("Park Hotel Tokyo", "Hoshinoya Tokyo", etc.), nightly rates
     $80-$400, walk scores 60-95, image_url placeholders ("PLACEHOLDER")
     and image_credit placeholders for the first pass

   HotelGrid component at components/hotels/hotel-grid.tsx:
   - 3x2 grid
   - Card has image, name, neighborhood, nightly rate, distance to
     selected airport, walk score
   - "Photo: <name> / Unsplash" attribution chip on each card
   - 240ms stagger 30ms per card
   - Empty state, error state, wrong-shape affordance as usual

2. neighborhood_map tool at lib/tools/poi-search.ts:
   - Returns 3 neighborhoods with lat/lng + POI counts
   - Hand-seeded for Tokyo for now (Shibuya, Shinjuku, Asakusa)

   NeighborhoodMap component at components/map/neighborhood-map.tsx:
   - MapLibre GL JS with Maptiler dark style
     (https://api.maptiler.com/maps/streets-v2-dark/style.json?key=KEY)
     OR OpenFreeMap if MAPTILER_KEY is empty
     (https://tiles.openfreemap.org/styles/dark)
   - Each neighborhood is a GeoJSON Feature with a labeled symbol layer
   - Selecting a neighborhood emits a neighborhood:selected event
     that filters the hotel grid above (shared state)
   - 300ms fade-in tile, 400ms easeInOut neighborhood reveal

3. build_itinerary tool at lib/tools/build-itinerary.ts:
   - Input: { selected_flight_id, selected_hotel_id, pace }
   - Returns: 3 days with timed blocks (morning, afternoon, evening)
     each with title, location_id, duration_minutes
   - Hand-seed the activities for Tokyo from a small inline list
     for now (will swap for Foursquare on Day 2 afternoon if time)

   DayCalendar component at components/calendar/day-calendar.tsx:
   - 3 columns (Day 1, Day 2, Day 3) using shadcn Tabs or a custom layout
   - Vertical scrollable strips with timed blocks
   - Each block animates in from its map pin via shared
     view-transition-name="poi-${id}"
   - Press `e` on a focused block to enter edit mode

For each component: designed skeleton, empty state, error state,
"wrong shape? ↵ ask differently" affordance.

Motion: 220-260ms enter, ease-out cubic. No animation library.

Wire all three tools into the registry.

End of session goal: full chain prompt → form → table → hotels →
map → calendar. All six components animate via View Transitions.
```

---

## Day 2 — 1400 — System prompt + polish + edge cases

```
Read CLAUDE.md if needed. Polish pass.

1. Write the production system prompt at lib/system-prompt.ts.
   It encodes a deterministic, ordered heuristic. Include three
   worked examples in the prompt. Structure:

   You are a travel planning agent. You have six tools. Pick one
   per turn, in this order:

   1. If the user's prompt is missing dates, party size, or major
      constraints, call clarifying_form. Stop.
   2. Else if the user has expressed comparison intent (words like
      "flights", "options", "compare", "cheapest", "fastest"),
      call flight_table.
   3. Else if the user has decided a destination AND is asking
      about geography, neighborhoods, or where to stay, call
      neighborhood_map.
   4. Else if the trip spans multiple days AND flights and hotels
      are picked, call day_calendar.
   5. Else if the user has confirmed everything ("ship it", "book",
      "looks good", "perfect"), call summary_card.
   6. Otherwise call hotel_grid as the default exploratory state.

   Worked example 1: "plan me a 3-day Tokyo trip under $1500" →
   missing return date and travelers → call clarifying_form.

   Worked example 2: "compare flights JFK to LHR June 12-19" →
   has comparison intent → call flight_table.

   Worked example 3: "where in Lisbon should we stay" →
   destination decided, geography question → call neighborhood_map.

2. Implement multi-step agent loop with stopWhen: stepCountIs(5).
   Stream tool-call and tool-result parts to the reasoning column
   in real time, formatted as Geist Mono lines:
     HH:MM:SS  event_kind  payload

3. Add the ⌘K command palette using cmdk:
   - Items: rerun current tool, jump to step N, change model,
     toggle reasoning column, share trip, save trip
   - Style as a centered floating card with backdrop blur

4. Add the keyboard overlay component at components/keyboard-overlay.tsx,
   triggered by ?:
   - Show all shortcuts in a clean grid (see ADR-0005 for the list)
   - Centered floating card with backdrop blur

5. Empty/error/loading states audit. Each tool component must render
   one of three states: skeleton (initial), populated (success),
   error-with-retry. No generic spinners. No <p>Loading...</p>.

6. The "wrong shape? ↵ ask differently" affordance must be on all
   six components. Verify it returns focus to the textarea with
   the original prompt prefixed by "// ".

7. Build the SummaryCard component at components/summary/summary-card.tsx:
   - Single card with itinerary digest, total spent, +/- under-budget
     delta, two buttons: Save (⌘S) and Share (⌘⇧L)
   - Save writes to localStorage
   - Share is a stub for Day 3 (or Day 4 stretch)

End of session goal: the full demo runs end to end on the live API.
Ready to record fixtures tomorrow morning.
```

---

## Day 3 — 0900 — Cache, evals, deploy, README

```
Read CLAUDE.md if needed. Final shipping pass.

1. Build a `pnpm cache:runs` script at scripts/cache-runs.ts:
   - For each of the 5 canonical prompts (see CLAUDE.md), run the
     live agent and capture every tool-call and tool-result with
     timestamps
   - Write to data/cached-runs/<slug>.json in this shape:
     {
       _meta: { slug, prompt, recorded_at, duration_ms, model },
       events: [
         { t: 0, type: "intent", value: "plan_trip" },
         { t: 200, type: "tool-call", name: "clarifying_form", args: {} },
         { t: 1800, type: "tool-result", name: "clarifying_form", result: {...} },
         ...
       ]
     }
   - Add `cache:runs` to package.json scripts

2. Implement the fixture replayer in app/api/agent/route.ts:
   - When NEXT_PUBLIC_DEMO_MODE === 'cached' AND the prompt matches
     a cached slug (case-insensitive trim match), bypass OpenAI and
     replay the fixture
   - Stream tool parts with realistic inter-arrival delays
     (200-1800ms randomized, but capped at the recorded duration)
   - Anything outside the cached set falls through to live

3. Build the eval harness at evals/run.ts:
   - Read evals/prompts.jsonl
   - For each prompt, call streamText with temperature: 0 and the
     production system prompt
   - Capture the first tool-call part emitted
   - Compare to expected_first_tool
   - Print a markdown table:
     | # | prompt | expected | got | pass |
   - Print final score: X/20
   - Exit 1 if score < 18
   - Add `eval` to package.json scripts

4. Generate a GitHub Action at .github/workflows/eval.yml:
   - Runs on push to main
   - Sets OPENAI_API_KEY from secrets
   - Runs `pnpm eval`
   - Fails the build if score < 18

5. Verify all 5 ADRs in docs/decisions/ are clean and accurate.
   Update if a decision changed during the build.

6. Final README pass:
   - Replace the placeholder demo.gif path with a real one
   - Add the live URL once Vercel is deployed
   - Verify all environment variable docs are accurate

7. Generate a single OG image at public/og.png using @vercel/og.
   The image is a screenshot of the calendar's first day with the
   tagline "The interface is the output" in Geist Sans.

8. Deploy:
   - Push to GitHub
   - Connect on Vercel
   - Set env vars in the Vercel dashboard (NOT in .env.production)
   - Set NEXT_PUBLIC_DEMO_MODE=cached on the production deployment
   - Add the URL to the README

End of session goal: deployed, evals passing, all 5 fixtures
recorded, README clean.

After this session, I record the 90-second video myself.
```

---

## Day 3 — 1400 — Launch (no Claude Code session needed)

I record the video and post. Reference the launch kit in the build spec.

---

## Stretch — Day 4 (optional)

```
Read CLAUDE.md. Three optional adds:

1. Voice mode at components/agent/voice-button.tsx:
   - Small text button "speak" near the textarea
   - Opens a Realtime transcription session
     (openai.beta.realtime.sessions.create with type "transcription"
     and model "gpt-realtime-whisper")
   - Audio in via WebRTC
   - Transcription deltas stream into the textarea as the user speaks
   - ⌘↵ or 1.5s pause commits

2. Public read-only share at app/(share)/[id]/page.tsx:
   - Mint a short slug via nanoid
   - Persist the trip JSON to Vercel KV
   - Render the same component sequence in read-only mode
   - Preserve view-transition-name attributes

3. MCP server at packages/mcp/server.ts:
   - Use @modelcontextprotocol/sdk
   - Expose four tools: plan_trip, compare_flights, find_hotels,
     build_itinerary
   - Same Zod schemas as the web app
   - Test with Claude Desktop

Do the stretch in this order. Stop when energy runs out.
```

---

## Recovery prompts (if you get stuck mid-session)

**The agent picks the wrong component:**
```
Open lib/system-prompt.ts. Add a worked example for the prompt that
just failed, showing the correct tool choice. Re-run pnpm eval.
```

**A View Transition isn't firing:**
```
Confirm both elements share the same view-transition-name. Confirm
the state change is wrapped in startTransition. If both are true and
it still doesn't fire, this is a known React 19 canary edge case;
add a fallback CSS opacity transition.
```

**Cursor or Claude Code is making things up:**
```
Stop. Read CLAUDE.md again. Tell me what file you are about to edit
and what you are about to change. Wait for me to confirm.
```

**You want to refactor:**
```
Don't refactor. The post is on Wednesday. Ship the version we have.
```
