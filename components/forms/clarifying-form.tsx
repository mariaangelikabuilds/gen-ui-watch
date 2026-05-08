"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioItem } from "@/components/ui/radio-group";
import { Card, CardContent } from "@/components/ui/card";
import { WrongShape } from "@/components/agent/wrong-shape";

type Pace = "slow" | "balanced" | "packed";

export function ClarifyingForm({
  output,
  onSubmit,
  onWrongShape,
}: {
  output?: { reason?: string; fields?: { pace: Pace } };
  onSubmit?: (payload: {
    return_date: string;
    travelers: number;
    dietary: string;
    pace: Pace;
  }) => void;
  onWrongShape?: () => void;
}) {
  const [returnDate, setReturnDate] = useState("");
  const [travelers, setTravelers] = useState(1);
  const [dietary, setDietary] = useState("");
  const [pace, setPace] = useState<Pace>(output?.fields?.pace ?? "balanced");

  function submit(e?: React.FormEvent) {
    e?.preventDefault();
    onSubmit?.({ return_date: returnDate, travelers, dietary, pace });
  }

  function onKey(e: React.KeyboardEvent<HTMLFormElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") submit();
  }

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <div className="flex items-center justify-between border-b border-border px-5 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          <span>02 / clarify</span>
          {output?.reason && <span className="text-muted-foreground/70">{output.reason}</span>}
        </div>
        <form onSubmit={submit} onKeyDown={onKey} className="grid gap-5 p-5">
          <div className="grid gap-2">
            <label className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              return date
            </label>
            <Input
              type="date"
              value={returnDate}
              onChange={(e) => setReturnDate(e.target.value)}
              autoFocus
              style={{ viewTransitionName: "primary-input" } as React.CSSProperties}
            />
          </div>

          <div className="grid grid-cols-2 gap-5">
            <div className="grid gap-2">
              <label className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                travelers
              </label>
              <Input
                type="number"
                min={1}
                max={9}
                value={travelers}
                onChange={(e) => setTravelers(Number(e.target.value))}
              />
            </div>
            <div className="grid gap-2">
              <label className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                dietary
              </label>
              <Input
                value={dietary}
                placeholder="vegetarian, halal, none…"
                onChange={(e) => setDietary(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-2">
            <label className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              pace
            </label>
            <RadioGroup value={pace} onValueChange={(v) => setPace(v as Pace)}>
              <RadioItem value="slow" label="slow" />
              <RadioItem value="balanced" label="balanced" />
              <RadioItem value="packed" label="packed" />
            </RadioGroup>
          </div>

          <div className="flex items-center justify-between border-t border-border pt-4">
            <WrongShape onClick={() => onWrongShape?.()} />
            <Button type="submit" size="sm" className="font-mono text-[10px] uppercase tracking-[0.2em]">
              continue
              <span className="text-primary-foreground/60">⌘↵</span>
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
