import hotels from "@/data/hotels.tokyo.json";

const ACTIVITIES = [
  { id: "tsukiji", title: "Tsukiji breakfast crawl", location_id: "tsukiji", duration_minutes: 90 },
  { id: "meiji", title: "Meiji Jingu walk", location_id: "meiji-jingu", duration_minutes: 75 },
  { id: "shibuya-cross", title: "Shibuya crossing + Hachiko", location_id: "shibuya", duration_minutes: 60 },
  { id: "ginza-coffee", title: "Ginza coffee, kissaten route", location_id: "ginza", duration_minutes: 120 },
  { id: "ramen-shinjuku", title: "Ramen Yokocho, Shinjuku", location_id: "shinjuku", duration_minutes: 90 },
  { id: "asakusa-temple", title: "Senso-ji Temple", location_id: "asakusa", duration_minutes: 90 },
  { id: "akihabara", title: "Akihabara, electric town", location_id: "akihabara", duration_minutes: 120 },
  { id: "harajuku", title: "Harajuku Takeshita-dori", location_id: "harajuku", duration_minutes: 60 },
  { id: "izakaya", title: "Izakaya hop, Golden Gai", location_id: "shinjuku", duration_minutes: 150 },
  { id: "yanaka", title: "Yanaka old-town stroll", location_id: "yanaka", duration_minutes: 120 },
  { id: "shimokita", title: "Shimokitazawa, vintage shops", location_id: "shimokitazawa", duration_minutes: 120 },
  { id: "skytree", title: "Tokyo Skytree, sunset", location_id: "sumida", duration_minutes: 90 },
];

type Input = {
  selected_flight_id: string;
  selected_hotel_id: string;
  pace: "slow" | "balanced" | "packed";
  days: number;
};

export function buildItinerary(input: Input) {
  const hotel = hotels.find((h) => h.id === input.selected_hotel_id);
  const blocksPerDay = input.pace === "slow" ? 2 : input.pace === "packed" ? 4 : 3;
  const slots: Array<"morning" | "afternoon" | "evening" | "late"> = ["morning", "afternoon", "evening", "late"];

  const days = Array.from({ length: input.days }, (_, dayIdx) => {
    const blocks = Array.from({ length: blocksPerDay }, (_, slotIdx) => {
      const activity = ACTIVITIES[(dayIdx * blocksPerDay + slotIdx) % ACTIVITIES.length];
      return {
        slot: slots[slotIdx],
        ...activity,
      };
    });
    return {
      day: dayIdx + 1,
      label: `Day ${dayIdx + 1}`,
      blocks,
    };
  });

  return {
    flight_id: input.selected_flight_id,
    hotel_id: input.selected_hotel_id,
    hotel_name: hotel?.name ?? null,
    pace: input.pace,
    days,
  };
}
