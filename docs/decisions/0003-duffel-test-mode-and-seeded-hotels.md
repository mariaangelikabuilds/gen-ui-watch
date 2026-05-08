# 0003 — Duffel test mode and seeded hotels

**Status:** Accepted
**Date:** 2026-05-08

## Context

The demo needs flight data, hotel data, neighborhood map data, and points of interest. Build window is 1–3 days. The candidate has no production data and no API partnerships.

## Decision

- **Flights:** Duffel test mode. Sandbox airline "Duffel Airways" with predictable inventory and named test scenarios (stopovers, no-results, timeouts). No card required.
- **Hotels:** 12 hand-seeded JSON entries per city in `data/hotels.tokyo.json` with real lat/lng, plausible names, walk scores, and Unsplash-hotlinked images with photographer attribution per Unsplash API guidelines.
- **Maps:** MapLibre GL JS (MIT, Linux Foundation governance) with Maptiler dark-style tiles on the free tier. Backup: OpenFreeMap (no key, no account).
- **Points of interest:** Foursquare Places API. $200/month free credit. Cache responses to `data/places.tokyo.json`.

## Alternatives considered

**Amadeus Self-Service** for flights. Generous free tier (10,000+ monthly calls) but inventory is "a copy of the real one" and gets exhausted in test, breaking demos.

**Skyscanner via Bright Data or Firecrawl scrape.** Real data but ToS exposure is real and rate limits can break a recording mid-take.

**Booking.com Demand API** for hotels. Requires Managed Affiliate Partner status with multi-stage approval. Unrealistic for a 3-day build.

**Mapbox GL JS.** Went proprietary in late 2020. MapLibre is the open fork.

**Google Places.** $200 monthly credit but per-load pricing was restructured higher in 2026.

## Consequences

- Duffel test bookings are not real. The UI shows a small "test mode" badge near every price column to keep the demo honest.
- Unsplash images must be hotlinked, never re-hosted. Attribution chip on every hotel card.
- Foursquare is set to a $0 hard spending cap so the free credit cannot be exceeded.
- Five canonical prompts are pre-cached as fixtures in `data/cached-runs/` so live recording never fails on a flaky external call.
