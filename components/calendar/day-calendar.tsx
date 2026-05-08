"use client";

import { useEffect, useState } from "react";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { WrongShape } from "@/components/agent/wrong-shape";
import { cn } from "@/lib/utils";

type Block = {
  slot: "morning" | "afternoon" | "evening" | "late";
  id: string;
  title: string;
  location_id: string;
  duration_minutes: number;
};

type Day = {
  day: number;
  label: string;
  blocks: Block[];
};

export function DayCalendar({
  output,
  onConfirm,
  onWrongShape,
}: {
  output?: { days: Day[]; hotel_name: string | null; pace: string };
  onConfirm?: () => void;
  onWrongShape?: () => void;
}) {
  const [focused, setFocused] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "e" && focused) {
        setEditing((curr) => (curr === focused ? null : focused));
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [focused]);

  if (!output)
    return (
      <Card>
        <CardContent className="p-6 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          05 / schedule · loading
        </CardContent>
      </Card>
    );

  return (
    <Card>
      <CardContent className="p-0">
        <div className="flex items-center justify-between border-b border-border px-5 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          <span>
            05 / schedule · {output.hotel_name ?? "—"} · {output.pace}
          </span>
          <WrongShape onClick={() => onWrongShape?.()} />
        </div>
        <div className="grid grid-cols-1 divide-y divide-border md:grid-cols-3 md:divide-x md:divide-y-0">
          {output.days.map((d) => (
            <div key={d.day} className="space-y-2 p-5">
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                {d.label}
              </div>
              <ul className="space-y-2">
                {d.blocks.map((b) => (
                  <li
                    key={`${d.day}-${b.id}`}
                    tabIndex={0}
                    onFocus={() => setFocused(`${d.day}-${b.id}`)}
                    onBlur={() => setFocused((c) => (c === `${d.day}-${b.id}` ? null : c))}
                    style={{ viewTransitionName: `poi-${b.id}` } as React.CSSProperties}
                    className={cn(
                      "rounded-md border border-border bg-card p-3 outline-none transition-colors hover:border-accent/40 focus:border-accent",
                      editing === `${d.day}-${b.id}` && "border-accent bg-accent/5",
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm text-foreground">{b.title}</span>
                      <Badge variant="ghost">{b.slot}</Badge>
                    </div>
                    <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                      {b.duration_minutes} min
                      {editing === `${d.day}-${b.id}` && " · edit mode"}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between border-t border-border px-5 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground/70">
          <span>press e to edit a focused block</span>
          <button
            type="button"
            onClick={() => onConfirm?.()}
            className="rounded-md bg-primary px-3 py-1 text-primary-foreground hover:bg-primary/90"
          >
            ship it ↵
          </button>
        </div>
      </CardContent>
    </Card>
  );
}
