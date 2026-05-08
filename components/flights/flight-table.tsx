"use client";

import { useEffect, useState } from "react";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { WrongShape } from "@/components/agent/wrong-shape";
import { cn } from "@/lib/utils";

type Offer = {
  id: string;
  airline_name: string;
  depart_at: string;
  arrive_at: string;
  stops: number;
  duration_minutes: number;
  co2_kg: number;
  price_usd: number;
};

export function FlightTable({
  output,
  onSelect,
  onWrongShape,
}: {
  output?: { offers: Offer[] };
  onSelect?: (offer: Offer) => void;
  onWrongShape?: () => void;
}) {
  const offers = output?.offers ?? [];
  const [cursor, setCursor] = useState(0);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (offers.length === 0) return;
      if (e.key === "j") setCursor((c) => Math.min(offers.length - 1, c + 1));
      if (e.key === "k") setCursor((c) => Math.max(0, c - 1));
      if (e.key === "Enter") onSelect?.(offers[cursor]);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [offers, cursor, onSelect]);

  if (!output) return <FlightTableSkeleton />;
  if (offers.length === 0) return <FlightTableEmpty onWrongShape={onWrongShape} />;

  return (
    <Card>
      <CardContent className="p-0">
        <div className="flex items-center justify-between border-b border-border px-5 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          <span>03 / compare · {offers.length} offers</span>
          <WrongShape onClick={() => onWrongShape?.()} />
        </div>
        <div className="grid grid-cols-[1.4fr_2fr_0.8fr_1fr_0.9fr_1fr] border-b border-border px-5 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground/70">
          <span>airline</span>
          <span>depart → arrive</span>
          <span>stops</span>
          <span>duration</span>
          <span>co₂</span>
          <span className="text-right">price</span>
        </div>
        <ul role="listbox" aria-label="flight offers" className="divide-y divide-border">
          {offers.map((o, i) => (
            <li
              key={o.id}
              role="option"
              aria-selected={i === cursor}
              tabIndex={i === cursor ? 0 : -1}
              onClick={() => setCursor(i)}
              onDoubleClick={() => onSelect?.(o)}
              className={cn(
                "grid grid-cols-[1.4fr_2fr_0.8fr_1fr_0.9fr_1fr] items-center px-5 py-3 text-sm transition-colors hover:bg-card",
                i === cursor && "bg-card outline outline-1 outline-accent/40",
              )}
            >
              <span className="text-foreground">{o.airline_name}</span>
              <span className="font-mono text-xs text-muted-foreground">
                {fmt(o.depart_at)} → {fmt(o.arrive_at)}
              </span>
              <span className="font-mono text-xs">
                {o.stops === 0 ? "direct" : `${o.stops} stop`}
              </span>
              <span className="font-mono text-xs">{minToHour(o.duration_minutes)}</span>
              <span className="font-mono text-xs">{o.co2_kg} kg</span>
              <span
                className="flex items-center justify-end gap-2"
                style={
                  i === cursor
                    ? ({ viewTransitionName: "trip-budget" } as React.CSSProperties)
                    : undefined
                }
              >
                <Badge variant="default">test mode</Badge>
                <span className="font-mono text-sm tabular-nums text-foreground">
                  ${o.price_usd}
                </span>
              </span>
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-between border-t border-border px-5 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground/70">
          <span>j/k navigate · ↵ select</span>
          <span>per ADR-0003</span>
        </div>
      </CardContent>
    </Card>
  );
}

function FlightTableSkeleton() {
  return (
    <Card>
      <CardContent className="p-0">
        <div className="border-b border-border px-5 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          03 / compare · loading
        </div>
        <div className="space-y-2 p-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="grid grid-cols-[1.4fr_2fr_0.8fr_1fr_0.9fr_1fr] gap-3">
              <Skeleton className="h-4" />
              <Skeleton className="h-4" />
              <Skeleton className="h-4" />
              <Skeleton className="h-4" />
              <Skeleton className="h-4" />
              <Skeleton className="h-4" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function FlightTableEmpty({ onWrongShape }: { onWrongShape?: () => void }) {
  return (
    <Card>
      <CardContent className="space-y-3 p-6">
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          03 / compare
        </div>
        <p className="text-sm text-foreground">
          No flights match. Loosen budget?
        </p>
        <WrongShape onClick={() => onWrongShape?.()} />
      </CardContent>
    </Card>
  );
}

function fmt(iso: string) {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function minToHour(m: number) {
  const h = Math.floor(m / 60);
  const r = m % 60;
  return `${h}h${r ? ` ${r}m` : ""}`;
}
