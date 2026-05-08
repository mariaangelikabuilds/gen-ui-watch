"use client";

import { useEffect, useState } from "react";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const SHORTCUTS: Array<{ keys: string; label: string }> = [
  { keys: "⌘ ↵", label: "send prompt" },
  { keys: "j / k", label: "table navigate" },
  { keys: "↵", label: "select / commit" },
  { keys: "e", label: "edit focused calendar block" },
  { keys: "\\", label: "toggle reasoning column" },
  { keys: "⌘ K", label: "command palette" },
  { keys: "⌘ S", label: "save trip" },
  { keys: "⌘ ⇧ L", label: "share trip" },
  { keys: "?", label: "this overlay" },
  { keys: "esc", label: "dismiss overlay / palette" },
];

export function KeyboardOverlay() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      const inField = tag === "INPUT" || tag === "TEXTAREA" || target?.isContentEditable;
      if (e.key === "?" && !inField) {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 backdrop-blur-sm"
      onClick={() => setOpen(false)}
    >
      <Card
        onClick={(e) => e.stopPropagation()}
        className="w-[min(560px,92vw)] p-6"
      >
        <div className="mb-4 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          <span>keyboard</span>
          <Badge variant="ghost">esc</Badge>
        </div>
        <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5">
          {SHORTCUTS.map((s) => (
            <li
              key={s.keys}
              className="flex items-center justify-between border-b border-border/40 pb-2"
            >
              <span className="text-sm text-foreground">{s.label}</span>
              <span className="font-mono text-xs text-muted-foreground">
                {s.keys}
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
