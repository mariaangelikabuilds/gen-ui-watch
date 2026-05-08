import "server-only";

import { Duffel } from "@duffel/api";

export type FlightOffer = {
  id: string;
  airline_name: string;
  depart_at: string;
  arrive_at: string;
  stops: number;
  duration_minutes: number;
  co2_kg: number;
  price_usd: number;
};

const FALLBACK: FlightOffer[] = [
  {
    id: "JL001",
    airline_name: "Japan Airlines",
    depart_at: "2026-06-12T11:10:00Z",
    arrive_at: "2026-06-13T15:25:00Z",
    stops: 0,
    duration_minutes: 805,
    co2_kg: 1185,
    price_usd: 1142,
  },
  {
    id: "NH009",
    airline_name: "ANA",
    depart_at: "2026-06-12T11:25:00Z",
    arrive_at: "2026-06-13T15:55:00Z",
    stops: 0,
    duration_minutes: 810,
    co2_kg: 1190,
    price_usd: 1198,
  },
  {
    id: "UA079",
    airline_name: "United",
    depart_at: "2026-06-12T17:30:00Z",
    arrive_at: "2026-06-13T20:50:00Z",
    stops: 0,
    duration_minutes: 800,
    co2_kg: 1240,
    price_usd: 968,
  },
  {
    id: "AA169",
    airline_name: "American",
    depart_at: "2026-06-12T13:50:00Z",
    arrive_at: "2026-06-14T00:10:00Z",
    stops: 1,
    duration_minutes: 1100,
    co2_kg: 1380,
    price_usd: 822,
  },
  {
    id: "DL635",
    airline_name: "Delta",
    depart_at: "2026-06-12T16:05:00Z",
    arrive_at: "2026-06-14T02:25:00Z",
    stops: 1,
    duration_minutes: 1100,
    co2_kg: 1410,
    price_usd: 879,
  },
];

type SearchInput = {
  origin: string;
  destination: string;
  departure_date: string;
  return_date: string | null;
  travelers: number;
  max_price_usd: number;
};

export async function searchFlights(input: SearchInput): Promise<FlightOffer[]> {
  const token = process.env.DUFFEL_TOKEN;
  if (!token) return FALLBACK.filter((o) => o.price_usd <= input.max_price_usd);

  try {
    const duffel = new Duffel({ token });
    const baseSlice = {
      departure_time: null,
      arrival_time: null,
    };
    const slices: unknown[] = [
      {
        ...baseSlice,
        origin: input.origin,
        destination: input.destination,
        departure_date: input.departure_date,
      },
    ];
    if (input.return_date) {
      slices.push({
        ...baseSlice,
        origin: input.destination,
        destination: input.origin,
        departure_date: input.return_date,
      });
    }
    const offerRequest = await duffel.offerRequests.create({
      // Duffel SDK types are stricter than the API; cast to satisfy.
      slices: slices as never,
      passengers: Array.from({ length: input.travelers }, () => ({ type: "adult" as const })),
      cabin_class: "economy",
    });

    const offers = offerRequest.data.offers ?? [];
    const mapped = offers
      .slice(0, 12)
      .map((o): FlightOffer => {
        const slice = o.slices?.[0];
        const segs = slice?.segments ?? [];
        const first = segs[0];
        const last = segs[segs.length - 1];
        return {
          id: o.id,
          airline_name: o.owner?.name ?? "Unknown",
          depart_at: first?.departing_at ?? "",
          arrive_at: last?.arriving_at ?? "",
          stops: Math.max(0, segs.length - 1),
          duration_minutes: Math.round((slice?.duration ? parseDuration(slice.duration) : 0) / 60),
          co2_kg: Math.round(Number(o.total_emissions_kg ?? 0)),
          price_usd: Math.round(Number(o.total_amount ?? 0)),
        };
      })
      .filter((o) => o.price_usd > 0 && o.price_usd <= input.max_price_usd)
      .sort((a, b) => a.price_usd - b.price_usd)
      .slice(0, 7);

    return mapped.length ? mapped : FALLBACK.filter((o) => o.price_usd <= input.max_price_usd);
  } catch {
    return FALLBACK.filter((o) => o.price_usd <= input.max_price_usd);
  }
}

function parseDuration(iso: string): number {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
  if (!match) return 0;
  const h = Number(match[1] ?? 0);
  const m = Number(match[2] ?? 0);
  return h * 3600 + m * 60;
}
