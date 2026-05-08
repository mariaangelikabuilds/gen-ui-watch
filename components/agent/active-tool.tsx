"use client";

import { ViewTransition } from "react";

import { ClarifyingForm } from "@/components/forms/clarifying-form";
import { FlightTable } from "@/components/flights/flight-table";
import { HotelGrid } from "@/components/hotels/hotel-grid";
import { NeighborhoodMap } from "@/components/map/neighborhood-map";
import { DayCalendar } from "@/components/calendar/day-calendar";
import { SummaryCard } from "@/components/summary/summary-card";
import type { ToolName } from "@/lib/registry";

export type ActiveHandlers = {
  onWrongShape: () => void;
  onClarifySubmit: (form: {
    return_date: string;
    travelers: number;
    dietary: string;
    pace: "slow" | "balanced" | "packed";
  }) => void;
  onFlightSelect: (offer: {
    id: string;
    airline_name: string;
    price_usd: number;
  }) => void;
  onHotelSelect: (h: { id: string; name: string; neighborhood: string }) => void;
  onNeighborhoodSelect: (n: { id: string; name: string }) => void;
  onCalendarConfirm: () => void;
  onSummarySave: () => void;
  onSummaryShare: () => void;
};

export function ActiveTool({
  name,
  output,
  handlers,
}: {
  name: ToolName | null;
  output: unknown;
  handlers: ActiveHandlers;
}) {
  if (!name) return null;

  return (
    <ViewTransition>
      <div key={name} className="w-full">
        {name === "clarifying_form" && (
          <ClarifyingForm
            output={output as never}
            onSubmit={handlers.onClarifySubmit}
            onWrongShape={handlers.onWrongShape}
          />
        )}
        {name === "flight_table" && (
          <FlightTable
            output={output as never}
            onSelect={handlers.onFlightSelect}
            onWrongShape={handlers.onWrongShape}
          />
        )}
        {name === "hotel_grid" && (
          <HotelGrid
            output={output as never}
            onSelect={handlers.onHotelSelect}
            onWrongShape={handlers.onWrongShape}
          />
        )}
        {name === "neighborhood_map" && (
          <NeighborhoodMap
            output={output as never}
            onSelect={handlers.onNeighborhoodSelect}
            onWrongShape={handlers.onWrongShape}
          />
        )}
        {name === "day_calendar" && (
          <DayCalendar
            output={output as never}
            onConfirm={handlers.onCalendarConfirm}
            onWrongShape={handlers.onWrongShape}
          />
        )}
        {name === "summary_card" && (
          <SummaryCard
            output={output as never}
            onSave={handlers.onSummarySave}
            onShare={handlers.onSummaryShare}
            onWrongShape={handlers.onWrongShape}
          />
        )}
      </div>
    </ViewTransition>
  );
}
