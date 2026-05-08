"use client";

import { useEffect } from "react";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { WrongShape } from "@/components/agent/wrong-shape";

type Summary = {
  title: string;
  flight_id: string | null;
  hotel_id: string | null;
  days: number;
  total_usd: number;
  budget_usd: number;
};

export function SummaryCard({
  output,
  onSave,
  onShare,
  onWrongShape,
}: {
  output?: Summary;
  onSave?: (s: Summary) => void;
  onShare?: (s: Summary) => void;
  onWrongShape?: () => void;
}) {
  useEffect(() => {
    if (!output) return;
    const captured = output;
    function save() {
      try {
        const stored = JSON.parse(localStorage.getItem("gen-ui-watch:trips") ?? "[]");
        stored.push({ ...captured, saved_at: new Date().toISOString() });
        localStorage.setItem("gen-ui-watch:trips", JSON.stringify(stored));
      } catch {}
      onSave?.(captured);
    }
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        save();
      }
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === "l") {
        e.preventDefault();
        onShare?.(captured);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [output, onSave, onShare]);

  if (!output)
    return (
      <Card>
        <CardContent className="p-6 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          06 / ship · loading
        </CardContent>
      </Card>
    );

  const delta = output.budget_usd - output.total_usd;
  const under = delta >= 0;

  return (
    <Card>
      <CardContent className="space-y-5 p-6">
        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          <span>06 / ship</span>
          <WrongShape onClick={() => onWrongShape?.()} />
        </div>

        <div className="space-y-1">
          <div className="text-2xl font-medium tracking-tight text-foreground">
            {output.title}
          </div>
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            {output.days} days · flight {output.flight_id ?? "—"} · hotel {output.hotel_id ?? "—"}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 border-y border-border py-4">
          <Stat label="total" value={`$${output.total_usd.toLocaleString()}`} />
          <Stat label="budget" value={`$${output.budget_usd.toLocaleString()}`} />
          <Stat
            label={under ? "under" : "over"}
            value={`${under ? "−" : "+"}$${Math.abs(delta).toLocaleString()}`}
            tone={under ? "accent" : "warn"}
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="flex gap-1">
            <Badge variant="ghost">⌘S save</Badge>
            <Badge variant="ghost">⌘⇧L share</Badge>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onShare?.(output)}
              className="font-mono text-[10px] uppercase tracking-[0.2em]"
            >
              share
            </Button>
            <Button
              size="sm"
              onClick={() => onSave?.(output)}
              className="font-mono text-[10px] uppercase tracking-[0.2em]"
            >
              save
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "accent" | "warn";
}) {
  return (
    <div className="space-y-1">
      <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        {label}
      </div>
      <div
        className={
          tone === "accent"
            ? "font-mono text-lg tabular-nums text-accent"
            : tone === "warn"
              ? "font-mono text-lg tabular-nums text-destructive"
              : "font-mono text-lg tabular-nums text-foreground"
        }
      >
        {value}
      </div>
    </div>
  );
}
