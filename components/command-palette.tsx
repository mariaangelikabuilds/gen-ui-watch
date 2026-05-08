"use client";

import { Command } from "cmdk";
import { useEffect, useState } from "react";

const ITEMS: Array<{ id: string; label: string; group: string; shortcut?: string }> = [
  { id: "rerun", label: "rerun current tool", group: "agent" },
  { id: "jump-1", label: "jump to step 01 prompt", group: "navigate" },
  { id: "jump-2", label: "jump to step 02 clarify", group: "navigate" },
  { id: "jump-3", label: "jump to step 03 compare", group: "navigate" },
  { id: "jump-4", label: "jump to step 04 locate", group: "navigate" },
  { id: "jump-5", label: "jump to step 05 schedule", group: "navigate" },
  { id: "jump-6", label: "jump to step 06 ship", group: "navigate" },
  { id: "model", label: "change model", group: "agent" },
  { id: "toggle-reasoning", label: "toggle reasoning column", group: "ui", shortcut: "\\" },
  { id: "save", label: "save trip", group: "trip", shortcut: "⌘S" },
  { id: "share", label: "share trip", group: "trip", shortcut: "⌘⇧L" },
];

export function CommandPalette({
  onAction,
}: {
  onAction: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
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
      className="fixed inset-0 z-50 flex items-start justify-center bg-background/70 pt-[18vh] backdrop-blur-sm"
      onClick={() => setOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-[min(560px,92vw)] overflow-hidden rounded-lg border border-border bg-card shadow-2xl shadow-black/40"
      >
        <Command label="command palette" className="flex flex-col">
          <Command.Input
            placeholder="type a command…"
            className="h-12 w-full bg-transparent px-4 font-mono text-sm text-foreground outline-none placeholder:text-muted-foreground/60"
          />
          <Command.List className="max-h-80 overflow-y-auto border-t border-border p-1">
            <Command.Empty className="px-3 py-3 font-mono text-xs text-muted-foreground">
              no commands
            </Command.Empty>
            {Array.from(new Set(ITEMS.map((i) => i.group))).map((group) => (
              <Command.Group
                key={group}
                heading={group}
                className="px-1 [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.2em] [&_[cmdk-group-heading]]:text-muted-foreground/70"
              >
                {ITEMS.filter((i) => i.group === group).map((i) => (
                  <Command.Item
                    key={i.id}
                    value={i.label}
                    onSelect={() => {
                      onAction(i.id);
                      setOpen(false);
                    }}
                    className="flex cursor-pointer items-center justify-between rounded-md px-3 py-2 text-sm aria-selected:bg-accent/10 aria-selected:text-accent"
                  >
                    <span>{i.label}</span>
                    {i.shortcut && (
                      <span className="font-mono text-[10px] text-muted-foreground">{i.shortcut}</span>
                    )}
                  </Command.Item>
                ))}
              </Command.Group>
            ))}
          </Command.List>
        </Command>
      </div>
    </div>
  );
}
