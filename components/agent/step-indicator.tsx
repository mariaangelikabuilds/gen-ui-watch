"use client";

import { STEPS, type ToolName } from "@/lib/registry";
import { cn } from "@/lib/utils";

const ORDER: Record<ToolName | "prompt", number> = {
  prompt: 0,
  clarifying_form: 1,
  flight_table: 2,
  hotel_grid: 2,
  neighborhood_map: 3,
  day_calendar: 4,
  summary_card: 5,
};

export function StepIndicator({ active }: { active: ToolName | "prompt" }) {
  const activeIdx = ORDER[active];
  return (
    <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em]">
      {STEPS.map((step, i) => {
        const isActive = i === activeIdx;
        const isPast = i < activeIdx;
        return (
          <div key={step.id} className="flex items-center gap-3">
            <span
              className={cn(
                "transition-colors",
                isActive && "text-accent",
                isPast && "text-foreground",
                !isActive && !isPast && "text-muted-foreground/60",
              )}
            >
              {step.label}
            </span>
            {i < STEPS.length - 1 && (
              <span className="text-muted-foreground/30">·</span>
            )}
          </div>
        );
      })}
    </div>
  );
}
