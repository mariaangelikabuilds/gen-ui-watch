"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

export type ReasoningEvent = {
  ts: string;
  kind: string;
  payload: string;
};

export function ReasoningColumn({
  events,
  collapsed,
}: {
  events: ReasoningEvent[];
  collapsed: boolean;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [events]);

  return (
    <aside
      className={cn(
        "shrink-0 border-l border-border bg-background/40 transition-[width] duration-300 ease-out",
        collapsed ? "w-0 overflow-hidden" : "w-[380px]",
      )}
    >
      <div className="sticky top-0 flex items-center justify-between border-b border-border px-4 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground/70">
        <span>reasoning</span>
        <span>\</span>
      </div>
      <div ref={scrollRef} className="h-[calc(100vh-46px)] overflow-y-auto px-4 py-3">
        {events.length === 0 ? (
          <div className="font-mono text-xs text-muted-foreground/50">
            agent has not run yet
          </div>
        ) : (
          <ol className="space-y-1.5 font-mono text-[11px] leading-[1.6] text-muted-foreground">
            {events.map((ev, i) => (
              <li key={i} className="grid grid-cols-[64px_92px_1fr] gap-2">
                <span className="text-muted-foreground/50">{ev.ts}</span>
                <span
                  className={cn(
                    ev.kind === "tool" && "text-accent",
                    ev.kind === "error" && "text-destructive",
                  )}
                >
                  {ev.kind}
                </span>
                <span className="break-words text-foreground/80">{ev.payload}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </aside>
  );
}
