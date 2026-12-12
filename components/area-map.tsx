"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";

/** Read-only Leaflet map of area pins (only areas with verified coordinates). */
export function AreaMap({
  pins,
  label,
}: {
  pins: { lat: number; lng: number; name: string }[];
  label: string;
}) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let map: import("leaflet").Map | null = null;
    (async () => {
      const L = await import("leaflet");
      if (!el.current || !pins.length) return;
      map = L.map(el.current, { scrollWheelZoom: false });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "&copy; OpenStreetMap contributors",
      }).addTo(map);
      const icon = L.divIcon({
        className: "",
        html: '<span style="display:block;width:18px;height:18px;border-radius:50%;background:#C8161D;border:3px solid #111"></span>',
        iconSize: [18, 18],
        iconAnchor: [9, 9],
      });
      const group = L.featureGroup(
        pins.map((p) => L.marker([p.lat, p.lng], { icon, title: p.name }).bindTooltip(p.name)),
      );
      group.addTo(map);
      map.fitBounds(group.getBounds().pad(0.2));
    })();
    return () => {
      map?.remove();
    };
  }, [pins]);
  return (
    <div
      ref={el}
      role="application"
      aria-label={label}
      className="h-80 w-full overflow-hidden rounded-card border-2 border-border bg-sky-haze"
    />
  );
}
