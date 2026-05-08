# 0002 — Controlled component registry over open HTML generation

**Status:** Accepted
**Date:** 2026-05-08

## Context

Generative UI in 2026 sits on a spectrum. The CopilotKit taxonomy names three patterns: controlled (agent picks from a fixed set of components), declarative (agent emits structured JSON which a renderer maps to components), and open-ended (agent generates raw HTML/SVG/Canvas inside a sandboxed iframe).

## Decision

Use the controlled pattern. A fixed registry of six components lives in `lib/registry.ts`. Each component is paired with a Zod-typed tool. The agent picks a tool; the registry renders the matching component with type-checked props.

Components: `clarifying_form`, `flight_table`, `hotel_grid`, `neighborhood_map`, `day_calendar`, `summary_card`.

## Alternatives considered

**Declarative (Open-JSON-UI / A2UI).** The agent emits a tree of `{type, props, children}` JSON which a generic renderer walks. More flexible. Adds a layer of indirection that adds zero recruiter signal for this demo, where the components are already strong on their own.

**Open-ended (raw HTML in iframe).** Maximum flexibility, minimum reliability. The agent regenerates layout from scratch every turn. Inconsistent typography, inconsistent spacing, inconsistent quality. Wrong choice for a portfolio demo where every frame is a screenshot.

## Consequences

- The agent cannot invent UI it has not been given. Acceptable; the heuristic encodes the design intent.
- Adding a seventh component requires writing a tool plus a component. Cost is minutes, not hours.
- The eval harness can score "did the agent pick the right first component" against a labeled set.
- The "wrong shape? ↵ ask differently" affordance is a deliberate design admission that the heuristic will misfire on edge cases. The fallback is honest, not silent.
