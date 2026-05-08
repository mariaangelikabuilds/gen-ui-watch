"use client";

import { startTransition, useEffect, useMemo, useRef, useState } from "react";

import { TextareaPrompt } from "@/components/agent/textarea-prompt";
import { ReasoningColumn, type ReasoningEvent } from "@/components/agent/reasoning-column";
import { StepIndicator } from "@/components/agent/step-indicator";
import { ActiveTool, type ActiveHandlers } from "@/components/agent/active-tool";
import { KeyboardOverlay } from "@/components/keyboard-overlay";
import { CommandPalette } from "@/components/command-palette";
import { Badge } from "@/components/ui/badge";
import type { ToolName } from "@/lib/registry";

type Active = { name: ToolName; output?: unknown } | null;

type Pace = "slow" | "balanced" | "packed";

type ChainCtx = {
  origin_prompt: string;
  return_date?: string;
  travelers?: number;
  dietary?: string;
  pace?: Pace;
  flight_id?: string;
  flight_label?: string;
  flight_price?: number;
  hotel_id?: string;
  hotel_name?: string;
  neighborhood?: string;
  city?: string;
};

export default function Page() {
  const [prompt, setPrompt] = useState("");
  const [active, setActive] = useState<Active>(null);
  const [events, setEvents] = useState<ReasoningEvent[]>([]);
  const [status, setStatus] = useState<"idle" | "streaming" | "error">("idle");
  const [collapsed, setCollapsed] = useState(false);
  const ctxRef = useRef<ChainCtx>({ origin_prompt: "" });
  const lastPrompt = useRef("");

  const stepName: ToolName | "prompt" = active?.name ?? "prompt";
  const mode = useMemo(() => process.env.NEXT_PUBLIC_DEMO_MODE ?? "live", []);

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

  async function send(promptOverride?: string) {
    const text = (promptOverride ?? prompt).trim();
    if (!text) return;
    if (!ctxRef.current.origin_prompt) ctxRef.current.origin_prompt = text;
    lastPrompt.current = text;
    setStatus("streaming");
    if (!promptOverride) {
      setEvents([]);
      ctxRef.current = { origin_prompt: text };
    }
    pushEvent("input", truncate(text, 84));

    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ prompt: text }),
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
          try {
            handleChunk(JSON.parse(data));
          } catch {
            /* ignore */
          }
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
    } else if (t.startsWith("tool-output-available")) {
      pushEvent("result", shortJSON(chunk.output));
      startTransition(() =>
        setActive((curr) => (curr ? { ...curr, output: chunk.output } : curr)),
      );
    } else if (t === "error") {
      pushEvent("error", JSON.stringify(chunk));
    }
  }

  function onWrongShape() {
    setActive(null);
    setPrompt(`// ${lastPrompt.current}\n`);
  }

  const handlers: ActiveHandlers = {
    onWrongShape,
    onClarifySubmit: (form) => {
      ctxRef.current = { ...ctxRef.current, ...form };
      const next = `${ctxRef.current.origin_prompt}. confirmed: return ${form.return_date || "flexible"}, ${form.travelers} traveler${form.travelers === 1 ? "" : "s"}, dietary ${form.dietary || "none"}, ${form.pace} pace. compare flights.`;
      send(next);
    },
    onFlightSelect: (offer) => {
      ctxRef.current = {
        ...ctxRef.current,
        flight_id: offer.id,
        flight_label: offer.airline_name,
        flight_price: offer.price_usd,
      };
      send(
        `selected flight ${offer.id} (${offer.airline_name}, $${offer.price_usd}). show hotels in tokyo.`,
      );
    },
    onHotelSelect: (h) => {
      ctxRef.current = {
        ...ctxRef.current,
        hotel_id: h.id,
        hotel_name: h.name,
        neighborhood: h.neighborhood,
        city: "Tokyo",
      };
      send(
        `selected ${h.name} in ${h.neighborhood}. where in tokyo should i stay near ${h.neighborhood}?`,
      );
    },
    onNeighborhoodSelect: (n) => {
      ctxRef.current = { ...ctxRef.current, neighborhood: n.name };
      const c = ctxRef.current;
      send(
        `picked ${n.name}. build a 3-day itinerary, flight ${c.flight_id ?? "JL001"}, hotel ${c.hotel_id ?? "park-hotel-tokyo"}, ${c.pace ?? "balanced"} pace.`,
      );
    },
    onCalendarConfirm: () => {
      send("looks good, ship it.");
    },
    onSummarySave: () => {
      pushEvent("agent", "trip saved to local storage");
    },
    onSummaryShare: () => {
      pushEvent("agent", "share link (stretch goal)");
    },
  };

  function onPaletteAction(id: string) {
    if (id === "rerun") send(lastPrompt.current);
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
        <header className="flex items-center justify-between gap-6 border-b border-border px-6 py-4">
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
              onSubmit={() => send()}
              status={status}
            />
            <ActiveTool
              name={active?.name ?? null}
              output={active?.output}
              handlers={handlers}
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

function truncate(s: string, n: number) {
  return s.length <= n ? s : `${s.slice(0, n - 1)}…`;
}
