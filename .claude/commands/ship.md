---
description: Final pre-deploy checklist before pushing to Vercel
---

Run through the ship checklist. For each item, report status, then stop and ask if I want to proceed.

1. `pnpm typecheck` — passes with zero errors
2. `pnpm lint` — passes with zero warnings
3. `pnpm eval` — at least 18/20 passing
4. `data/cached-runs/` — all 5 fixtures present and non-stub
5. `.env.local` — all required keys present
6. README.md — live URL placeholder filled in
7. ADRs — match the actual built system, no stale decisions
8. `git status` — clean working tree
9. No `.env*` files staged
10. No `console.log` in shipped code (except in scripts/)

Report each as PASS or FAIL with one line of context. Don't fix anything yet. Wait for my call.
