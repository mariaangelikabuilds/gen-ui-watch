"use client";

import { ViewTransition } from "react";

import { ClarifyingForm } from "@/components/forms/clarifying-form";
import { FlightTable } from "@/components/flights/flight-table";
import { HotelGrid } from "@/components/hotels/hotel-grid";
import { NeighborhoodMap } from "@/components/map/neighborhood-map";
import { DayCalendar } from "@/components/calendar/day-calendar";
import { SummaryCard } from "@/components/summary/summary-card";
import type { ToolName } from "@/lib/registry";

export function ActiveTool({
  name,
  output,
  onWrongShape,
}: {
  name: ToolName | null;
  output: unknown;
  onWrongShape: () => void;
}) {
  if (!name) return null;

  return (
    <ViewTransition>
      <div key={name} className="w-full">
        {name === "clarifying_form" && (
          <ClarifyingForm
            output={output as never}
            onWrongShape={onWrongShape}
          />
        )}
        {name === "flight_table" && (
          <FlightTable output={output as never} onWrongShape={onWrongShape} />
        )}
        {name === "hotel_grid" && (
          <HotelGrid output={output as never} onWrongShape={onWrongShape} />
        )}
        {name === "neighborhood_map" && (
          <NeighborhoodMap output={output as never} onWrongShape={onWrongShape} />
        )}
        {name === "day_calendar" && (
          <DayCalendar output={output as never} onWrongShape={onWrongShape} />
        )}
        {name === "summary_card" && (
          <SummaryCard output={output as never} onWrongShape={onWrongShape} />
        )}
      </div>
    </ViewTransition>
  );
}
