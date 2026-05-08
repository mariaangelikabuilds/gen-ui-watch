"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { WrongShape } from "@/components/agent/wrong-shape";

type Hotel = {
  id: string;
  name: string;
  neighborhood: string;
  city: string;
  nightly_rate_usd: number;
  walk_score: number;
  image_credit: string;
};

export function HotelGrid({
  output,
  onSelect,
  onWrongShape,
}: {
  output?: { hotels: Hotel[]; neighborhood: string | null };
  onSelect?: (h: Hotel) => void;
  onWrongShape?: () => void;
}) {
  if (!output) return <HotelGridSkeleton />;
  if (output.hotels.length === 0)
    return (
      <Card>
        <CardContent className="space-y-3 p-6">
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            hotels · empty
          </div>
          <p className="text-sm text-foreground">No hotels in range. Try a different neighborhood?</p>
          <WrongShape onClick={() => onWrongShape?.()} />
        </CardContent>
      </Card>
    );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        <span>
          hotels · {output.hotels.length} · {output.neighborhood ?? "all neighborhoods"}
        </span>
        <WrongShape onClick={() => onWrongShape?.()} />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {output.hotels.map((h, i) => (
          <button
            key={h.id}
            type="button"
            onClick={() => onSelect?.(h)}
            className="group text-left"
            style={{ animationDelay: `${i * 30}ms` } as React.CSSProperties}
          >
            <Card className="overflow-hidden transition-colors group-hover:border-accent/40">
              <div
                className="aspect-[4/3] w-full bg-secondary"
                style={{ viewTransitionName: `hotel-${h.id}` } as React.CSSProperties}
              />
              <CardContent className="space-y-2 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-medium text-foreground">{h.name}</div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                      {h.neighborhood}
                    </div>
                  </div>
                  <span className="font-mono text-sm tabular-nums text-foreground">
                    ${h.nightly_rate_usd}
                  </span>
                </div>
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                  <Badge variant="ghost">walk {h.walk_score}</Badge>
                  <span className="truncate text-muted-foreground/60">{h.image_credit}</span>
                </div>
              </CardContent>
            </Card>
          </button>
        ))}
      </div>
    </div>
  );
}

function HotelGridSkeleton() {
  return (
    <div className="space-y-3">
      <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        hotels · loading
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i} className="overflow-hidden">
            <Skeleton className="aspect-[4/3] w-full rounded-none" />
            <CardContent className="space-y-2 p-4">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-1/3" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
