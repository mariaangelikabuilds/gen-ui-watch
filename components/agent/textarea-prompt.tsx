"use client";

import { useEffect, useRef } from "react";

import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const SAMPLES = [
  "plan me a 3-day Tokyo trip under $1500, landing before noon",
  "weekend in Lisbon with my partner, vegetarian, beach access",
  "solo 5 days in Mexico City, $2000, prefer walking neighborhoods",
];

export function TextareaPrompt({
  value,
  onChange,
  onSubmit,
  status,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  status: "idle" | "streaming" | "error";
}) {
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    ref.current?.focus();
  }, []);

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      onSubmit();
    }
  }

  return (
    <div className="mx-auto w-full max-w-[720px] space-y-3">
      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        <span>01 / prompt</span>
        <span>{status === "streaming" ? "streaming…" : "⌘↵ to send"}</span>
      </div>
      <Textarea
        ref={ref}
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder="describe a trip…"
        style={{ viewTransitionName: "primary-input" } as React.CSSProperties}
        className="text-base"
      />
      <div className="flex flex-wrap items-center gap-2">
        {SAMPLES.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => onChange(s)}
            className="rounded-md border border-border bg-card/40 px-2.5 py-1 text-left font-mono text-[11px] text-muted-foreground transition-colors hover:border-accent/40 hover:text-foreground"
          >
            {s}
          </button>
        ))}
        <div className="ml-auto flex items-center gap-2">
          <Badge variant="ghost">no chat</Badge>
          <Button
            type="button"
            size="sm"
            onClick={onSubmit}
            disabled={status === "streaming" || !value.trim()}
            className="font-mono text-[10px] uppercase tracking-[0.2em]"
          >
            send
          </Button>
        </div>
      </div>
    </div>
  );
}
