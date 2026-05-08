import { clarifyingFormTool } from "./clarifying-form";
import { flightTableTool } from "./flight-search";
import { hotelGridTool } from "./hotel-search";
import { neighborhoodMapTool } from "./poi-search";
import { dayCalendarTool } from "./build-itinerary";
import { summaryCardTool } from "./summary";

export const TOOLS = {
  clarifying_form: clarifyingFormTool,
  flight_table: flightTableTool,
  hotel_grid: hotelGridTool,
  neighborhood_map: neighborhoodMapTool,
  day_calendar: dayCalendarTool,
  summary_card: summaryCardTool,
} as const;
