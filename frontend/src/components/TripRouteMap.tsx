"use client";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import { TripDay } from "@/lib/types";

const DAY_COLORS = ["#c22a20", "#006233", "#a15a1f", "#2f5d9c", "#8b3a9e", "#c9962f", "#1f8a8a"];

const TRANSPORT_ICON: Record<string, string> = {
  walk: "🚶",
  petit_taxi: "🚕",
  tram: "🚊",
  bus: "🚌",
  car: "🚗",
};

function dayColor(dayNumber: number): string {
  return DAY_COLORS[(dayNumber - 1) % DAY_COLORS.length];
}

export default function TripRouteMap({ days }: { days: TripDay[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, { scrollWheelZoom: false });
    mapRef.current = map;
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);

    // Leaflet measures its container's size at creation time. If that size isn't final yet
    // (fade-in animation, fonts still loading, layout still settling), it renders with the
    // wrong tile bounds and part of the map stays blank until something forces a recalculation.
    // A ResizeObserver keeps it correct any time the container's real size changes.
    const resizeObserver = new ResizeObserver(() => map.invalidateSize());
    resizeObserver.observe(containerRef.current);

    const initialFix = window.setTimeout(() => map.invalidateSize(), 250);

    return () => {
      window.clearTimeout(initialFix);
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    map.invalidateSize();
    const layerGroup = L.layerGroup().addTo(map);
    const allPoints: [number, number][] = [];

    days.forEach((day) => {
      const color = dayColor(day.day_number);
      const points: [number, number][] = day.blocks
        .filter((b) => b.lat !== null && b.lng !== null)
        .map((b) => [b.lat as number, b.lng as number]);

      if (points.length > 1) {
        L.polyline(points, { color, weight: 3, opacity: 0.75, dashArray: "6 6" }).addTo(layerGroup);
      }

      day.blocks.forEach((block, i) => {
        if (block.lat === null || block.lng === null) return;
        allPoints.push([block.lat, block.lng]);
        const icon = L.divIcon({
          className: "",
          html: `<div style="background:${color};color:white;width:26px;height:26px;border-radius:9999px;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:600;border:2px solid white;box-shadow:0 1px 4px rgba(0,0,0,0.35);">${i + 1}</div>`,
          iconSize: [26, 26],
          iconAnchor: [13, 13],
        });
        L.marker([block.lat, block.lng], { icon })
          .bindPopup(
            `<strong>${block.time} · ${block.title}</strong><br/>${TRANSPORT_ICON[block.transport_mode] ?? ""} ${block.transport_mode.replace("_", " ")}`
          )
          .addTo(layerGroup);
      });
    });

    if (allPoints.length > 0) {
      map.fitBounds(L.latLngBounds(allPoints), { padding: [30, 30], maxZoom: 15 });
    }

    return () => {
      layerGroup.remove();
    };
  }, [days]);

  return (
    <div className="flex flex-col gap-3">
      <div ref={containerRef} className="h-[420px] w-full" />
      <div className="flex flex-wrap gap-3">
        {days.map((day) => (
          <span key={day.day_number} className="flex items-center gap-1.5 text-xs text-muted">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: dayColor(day.day_number) }} />
            Day {day.day_number}
          </span>
        ))}
      </div>
    </div>
  );
}
