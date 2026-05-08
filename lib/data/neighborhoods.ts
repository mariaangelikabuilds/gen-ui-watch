export type Neighborhood = {
  id: string;
  city: string;
  name: string;
  lat: number;
  lng: number;
  poi_count: number;
  vibe: string;
};

export const neighborhoods: Neighborhood[] = [
  {
    id: "shibuya",
    city: "Tokyo",
    name: "Shibuya",
    lat: 35.6595,
    lng: 139.7005,
    poi_count: 142,
    vibe: "neon, dense, late-night",
  },
  {
    id: "shinjuku",
    city: "Tokyo",
    name: "Shinjuku",
    lat: 35.6938,
    lng: 139.7034,
    poi_count: 168,
    vibe: "transit hub, mid-rise, food",
  },
  {
    id: "asakusa",
    city: "Tokyo",
    name: "Asakusa",
    lat: 35.7148,
    lng: 139.7967,
    poi_count: 88,
    vibe: "old-town, temple, riverside",
  },
];
