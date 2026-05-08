"use client";

import { Button } from "@/components/ui/button";

export function WrongShape({ onClick }: { onClick: () => void }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="xs"
      className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground"
      onClick={onClick}
    >
      wrong shape? ↵ ask differently
    </Button>
  );
}
