"use client";

import { startTransition, useEffect, useMemo, useRef, useState } from "react";

import { TextareaPrompt } from "@/components/agent/textarea-prompt";
import { ReasoningColumn, type ReasoningEvent } from "@/components/agent/reasoning-column";
import { StepIndicator } from "@/components/agent/step-indicator";
import { ActiveTool } from "@/components/agent/active-tool";
import { KeyboardOverlay } from "@/components/keyboard-overlay";
import { CommandPalette } from "@/components/command-palette";
import { Badge } from "@/components/ui/badge";
import type { ToolName } from "@/lib/registry";

type Active = { name: ToolName; output?: unknown } | null;

export default function Page() {
  const [prompt, setPrompt] = useState("");
  const [active, setActive] = useState<Active>(null);
  const [events, setEvents] = useState<ReasoningEvent[]>([]);
  const [status, setStatus] = useState<"idle" | "streaming" | "error">("idle");
  const [collapsed, setCollapsed] = useState(false);
  const lastPrompt = useRef("");

  const stepName: ToolName | "prompt" = active?.name ?? "prompt";

  const mode = useMemo(
    () => process.env.NEXT_PUBLIC_DEMO_MODE ?? "live",
    [],
  );

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      const inField = tag === "INPUT" || tag === "TEXTAREA" || target?.isContentEditable;
      if (e.key === "\\" && !inField) {
        e.preventDefault();
        setCollapsed((c) => !c);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function pushEvent(kind: string, payload: string) {
    const ts = new Date().toLocaleTimeString("en-GB", { hour12: false });
    setEvents((e) => [...e, { ts, kind, payload }]);
  }

  async function send() {
    if (!prompt.trim()) return;
    lastPrompt.current = prompt;
    setStatus("streaming");
    setEvents([]);
    pushEvent("intent", "plan_trip");

    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      if (!res.ok || !res.body) throw new Error("agent request failed");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data:")) continue;
          const data = trimmed.slice(5).trim();
          if (!data || data === "[DONE]") continue;
          let chunk: { type?: string; toolName?: string; toolCallId?: string; input?: unknown; output?: unknown };
          try {
            chunk = JSON.parse(data);
          } catch {
            continue;
          }
          handleChunk(chunk);
        }
      }
      setStatus("idle");
      pushEvent("agent", "stream complete");
    } catch (err) {
      setStatus("error");
      pushEvent("error", err instanceof Error ? err.message : String(err));
    }
  }

  function handleChunk(chunk: {
    type?: string;
    toolName?: string;
    toolCallId?: string;
    input?: unknown;
    output?: unknown;
  }) {
    const t = chunk.type ?? "";
    if (t.startsWith("tool-input-available") && chunk.toolName) {
      const name = chunk.toolName as ToolName;
      pushEvent("tool", `${name}  ${shortJSON(chunk.input)}`);
      startTransition(() => setActive({ name }));
    } else if (t.startsWith("tool-output-available") && chunk.toolCallId !== undefined) {
      pushEvent("result", shortJSON(chunk.output));
      startTransition(() =>
        setActive((curr) => (curr ? { ...curr, output: chunk.output } : curr)),
      );
    } else if (t === "text-delta" || t === "text-start" || t === "text-end") {
      // ignored: no chat text rendering per spec
    } else if (t === "error") {
      pushEvent("error", JSON.stringify(chunk));
    } else if (t === "finish") {
      pushEvent("agent", "step finished");
    }
  }

  function onWrongShape() {
    setActive(null);
    setPrompt(`// ${lastPrompt.current}\n`);
  }

  function onPaletteAction(id: string) {
    if (id === "rerun") send();
    if (id === "toggle-reasoning") setCollapsed((c) => !c);
    if (id.startsWith("jump-")) {
      const target = ["prompt", "clarifying_form", "flight_table", "neighborhood_map", "day_calendar", "summary_card"][
        Number(id.slice(5)) - 1
      ];
      if (target === "prompt") setActive(null);
      else if (target) setActive({ name: target as ToolName });
    }
  }

  return (
    <main className="flex min-h-dvh">
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-border px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs uppercase tracking-[0.3em] text-foreground">
              gen ui watch
            </span>
            <Badge variant="ghost">{mode}</Badge>
          </div>
          <StepIndicator active={stepName} />
        </header>

        <section className="flex-1 px-6 py-10">
          <div className="mx-auto w-full max-w-[860px] space-y-10">
            <TextareaPrompt
              value={prompt}
              onChange={setPrompt}
              onSubmit={send}
              status={status}
            />
            <ActiveTool
              name={active?.name ?? null}
              output={active?.output}
              onWrongShape={onWrongShape}
            />
          </div>
        </section>

        <footer className="border-t border-border px-6 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground/70">
          <span>? keyboard · ⌘K palette · \ reasoning</span>
        </footer>
      </div>
      <ReasoningColumn events={events} collapsed={collapsed} />

      <KeyboardOverlay />
      <CommandPalette onAction={onPaletteAction} />
    </main>
  );
}

function shortJSON(v: unknown) {
  if (v === undefined) return "—";
  try {
    const s = JSON.stringify(v);
    return s.length > 96 ? `${s.slice(0, 93)}…` : s;
  } catch {
    return String(v);
  }
}
