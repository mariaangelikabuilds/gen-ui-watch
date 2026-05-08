# 0005 — Keyboard-first interaction model

**Status:** Accepted
**Date:** 2026-05-08

## Context

The audience for this demo is technical: design engineers, AI engineers, and hiring managers at companies whose products (Linear, Cursor, Raycast, Superhuman, Vercel, Notion) are explicitly keyboard-first. The interaction model has to signal that level of care.

## Decision

Every primary action has a keyboard binding. Every component supports `j`/`k` selection where applicable. A `?` overlay shows the full shortcut list. Mouse interaction works but is the second-class path.

| Key | Action |
|-----|--------|
| `⌘K` | Command palette (rerun a tool, jump to step, change model) |
| `j` / `k` | Move selection in tables and grids |
| `↵` | Commit selection |
| `⌘↵` | Submit form / advance to next step |
| `e` | Edit selected calendar block |
| `r` | Rerun current tool with same args |
| `⌘S` | Save current trip to local storage |
| `⌘⇧L` | Share (mint public URL) |
| `\` | Toggle reasoning column |
| `?` | Show keyboard overlay |

Implementation uses the `cmdk` library for the command palette and a custom `useShortcut` hook for the rest.

## Alternatives considered

**Mouse-first with optional shortcuts.** The default for most products. Loses the signal.

**Vim-style modal keys.** Too aggressive for a 90-second demo. The user has not opted in.

**No shortcuts at all.** The demo recording would feel mouse-driven and slow.

## Consequences

- The `?` overlay is the screenshot people share. It's deliberate bait.
- The 90-second video can show all six components without ever touching the mouse, which compresses the timeline.
- Shortcuts conflict with browser defaults in a few places (`⌘S`, `⌘L`). The handler calls `preventDefault` and shows a toast confirming the override.
- Mobile users get the same UI without shortcuts. The textarea, taps, and View Transitions still work.
