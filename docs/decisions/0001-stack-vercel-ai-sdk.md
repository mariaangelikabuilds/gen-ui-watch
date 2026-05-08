# 0001 — Stack: Vercel AI SDK 5 over CopilotKit + AG-UI

**Status:** Accepted
**Date:** 2026-05-08

## Context

The project ships in 1–3 days. The agent emits typed tool calls; the frontend renders the right component per turn. Four candidate stacks were considered: Vercel AI SDK 5, CopilotKit + AG-UI protocol, assistant-ui, and OpenAI Apps SDK + MCP-UI.

## Decision

Build on Vercel AI SDK 5 with `streamText`, `stopWhen: stepCountIs(5)`, typed tool parts, and a controlled component registry rendered in Next.js 15 App Router.

## Alternatives considered

**CopilotKit + AG-UI** is the strongest runner-up. The protocol is real, the Series A is fresh, and the `useCopilotAction` render-prop pattern is clean. It costs a half day of integration time across three moving parts (agent backend, AG-UI bridge, React frontend) that this build does not need to demonstrate.

**assistant-ui** is shaped around a chat thread. The thesis of this demo is that the chat thread is the wrong shape. Using assistant-ui would force the build to fight the framework's grain.

**OpenAI Apps SDK + MCP-UI** ships inside ChatGPT. The recruiter's click would land on chatgpt.com, not on the candidate's portfolio. Wrong distribution channel.

## Consequences

- Single Next.js process. One deploy, one URL, one screenshot people share.
- The "I built on the AG-UI protocol" line is unavailable for résumé and post copy. Acceptable tradeoff: the demo itself is the artifact.
- AI SDK's `ai-sdk/rsc` package is officially paused. The build uses `useChat` + typed tool parts, not `streamUI`. ADR 0004 covers transitions separately.
- Migration to CopilotKit later is straightforward: tool registry maps directly to `useCopilotAction` calls.
