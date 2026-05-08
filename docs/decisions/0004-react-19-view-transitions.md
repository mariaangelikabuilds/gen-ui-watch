# 0004 — React 19 View Transitions over Framer Motion

**Status:** Accepted
**Date:** 2026-05-08

## Context

Each turn renders a different component. The morph between components is the demo's stop-the-scroll moment. Two approaches: imperative animation (Framer Motion, GSAP, Motion One) or declarative platform transitions (CSS View Transitions API, React 19 `<ViewTransition>`).

## Decision

Use the React 19 `<ViewTransition>` primitive plus shared `view-transition-name` attributes. Wrap state changes in `startTransition`. No animation library.

Shared transition names:
- `primary-input` on the homepage textarea and the form's first input
- `trip-budget` on the table's price chip and the calendar's "spent so far" widget
- `poi-${id}` on each map pin and its corresponding calendar event block

## Alternatives considered

**Framer Motion.** Battle-tested, ergonomic, large bundle. Works fine. Removes the technical hook from the LinkedIn post: "I deleted Framer Motion, the platform now handles this in 12 lines of CSS."

**Motion One.** Smaller bundle than Framer, same imperative model. Same removal of the hook.

**CSS View Transitions API directly without React 19's primitive.** Works for cross-document MPA transitions. The React primitive cleanly handles the SPA case where state, not navigation, drives the transition.

## Consequences

- Bundle is smaller. No animation library shipped.
- React 19 `<ViewTransition>` is in canary. Some routing edge cases (popstate / back button) are known not to animate. The demo uses forward navigation only, so this is fine.
- Browser support is solid in Chrome 126+ and Safari 18.2+. Firefox 144 is in beta. The fallback for unsupported browsers is no transition, which degrades gracefully — content still renders correctly, just without the morph.
- The "I deleted Framer Motion" line in the post copy is provable.
