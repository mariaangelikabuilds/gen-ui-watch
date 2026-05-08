"use client";

import { useEffect, useRef } from "react";
import maplibregl, { type Map } from "maplibre-gl";

import { Card, CardContent } from "@/components/ui/card";
import { WrongShape } from "@/components/agent/wrong-shape";

import "maplibre-gl/dist/maplibre-gl.css";

type Neighborhood = {
  id: string;
  city: string;
  name: string;
  lat: number;
  lng: number;
  poi_count: number;
  vibe: string;
};

export function NeighborhoodMap({
  output,
  onSelect,
  onWrongShape,
}: {
  output?: { neighborhoods: Neighborhood[]; city: string };
  onSelect?: (n: Neighborhood) => void;
  onWrongShape?: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<Map | null>(null);

  useEffect(() => {
    if (!ref.current || !output || output.neighborhoods.length === 0) return;
    const center = output.neighborhoods[0];
    const key = process.env.NEXT_PUBLIC_MAPTILER_KEY;
    const style = key
      ? `https://api.maptiler.com/maps/streets-v2-dark/style.json?key=${key}`
      : "https://tiles.openfreemap.org/styles/dark";

    const map = new maplibregl.Map({
      container: ref.current,
      style,
      center: [center.lng, center.lat],
      zoom: 11.2,
      attributionControl: false,
    });
    mapRef.current = map;

    map.on("load", () => {
      output.neighborhoods.forEach((n) => {
        const el = document.createElement("div");
        el.className =
          "h-2 w-2 rounded-full bg-[oklch(0.78_0.16_78)] ring-4 ring-[oklch(0.78_0.16_78/0.18)]";
        const popup = new maplibregl.Popup({
          closeButton: false,
          closeOnClick: false,
          offset: 12,
          className: "gen-ui-popup",
        }).setHTML(
          `<div style="font-family:var(--font-geist-mono);font-size:10px;text-transform:uppercase;letter-spacing:0.2em;color:oklch(0.92 0.005 260)">${n.name}</div><div style="font-family:var(--font-geist-mono);font-size:10px;color:oklch(0.55 0.01 260)">${n.poi_count} pois · ${n.vibe}</div>`,
        );

        new maplibregl.Marker({ element: el })
          .setLngLat([n.lng, n.lat])
          .setPopup(popup)
          .addTo(map);

        el.addEventListener("click", () => onSelect?.(n));
        el.addEventListener("mouseenter", () => popup.addTo(map));
        el.addEventListener("mouseleave", () => popup.remove());
      });
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [output, onSelect]);

  if (!output)
    return (
      <Card>
        <CardContent className="p-0">
          <div className="border-b border-border px-5 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            04 / locate · loading
          </div>
          <div className="aspect-[16/8] animate-pulse bg-secondary" />
        </CardContent>
      </Card>
    );

  return (
    <Card>
      <CardContent className="p-0">
        <div className="flex items-center justify-between border-b border-border px-5 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          <span>04 / locate · {output.city}</span>
          <WrongShape onClick={() => onWrongShape?.()} />
        </div>
        <div ref={ref} className="aspect-[16/8] w-full" />
      </CardContent>
    </Card>
  );
}
