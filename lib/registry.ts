import { ClarifyingForm } from "@/components/forms/clarifying-form";
import { FlightTable } from "@/components/flights/flight-table";
import { HotelGrid } from "@/components/hotels/hotel-grid";
import { NeighborhoodMap } from "@/components/map/neighborhood-map";
import { DayCalendar } from "@/components/calendar/day-calendar";
import { SummaryCard } from "@/components/summary/summary-card";

export type ToolName =
  | "clarifying_form"
  | "flight_table"
  | "hotel_grid"
  | "neighborhood_map"
  | "day_calendar"
  | "summary_card";

export const STEPS: Array<{ id: ToolName | "prompt"; label: string }> = [
  { id: "prompt", label: "01 / prompt" },
  { id: "clarifying_form", label: "02 / clarify" },
  { id: "flight_table", label: "03 / compare" },
  { id: "neighborhood_map", label: "04 / locate" },
  { id: "day_calendar", label: "05 / schedule" },
  { id: "summary_card", label: "06 / ship" },
];

export const REGISTRY = {
  clarifying_form: ClarifyingForm,
  flight_table: FlightTable,
  hotel_grid: HotelGrid,
  neighborhood_map: NeighborhoodMap,
  day_calendar: DayCalendar,
  summary_card: SummaryCard,
} as const;
