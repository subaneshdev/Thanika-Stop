"use client";

import "leaflet/dist/leaflet.css";
import type { Map as LeafletMap, Marker } from "leaflet";
import { LocateFixed, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

/** Approximate centre of the Kolathur locality, used only until the office location is configured. */
export const KOLATHUR_APPROX = { lat: 13.124, lng: 80.212 };

export function LocationPicker({
  value,
  onChange,
  center,
}: {
  value: { lat: number; lng: number } | null;
  onChange: (v: { lat: number; lng: number } | null) => void;
  center: { lat: number; lng: number } | null;
}) {
  const t = useTranslations("form");
  const el = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markerRef = useRef<Marker | null>(null);
  const leafletRef = useRef<typeof import("leaflet") | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = await import("leaflet");
      if (cancelled || !el.current || mapRef.current) return;
      leafletRef.current = L;
      const c = value ?? center ?? KOLATHUR_APPROX;
      const map = L.map(el.current, { scrollWheelZoom: false }).setView([c.lat, c.lng], 15);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "&copy; OpenStreetMap contributors",
      }).addTo(map);
      map.on("click", (e) => onChange({ lat: e.latlng.lat, lng: e.latlng.lng }));
      mapRef.current = map;
    })();
    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const L = leafletRef.current;
    const map = mapRef.current;
    if (!L || !map) return;
    if (!value) {
      markerRef.current?.remove();
      markerRef.current = null;
      return;
    }
    const icon = L.divIcon({
      className: "",
      html: '<span style="display:block;width:22px;height:22px;border-radius:50% 50% 50% 0;background:#C8161D;border:3px solid #111;transform:rotate(-45deg)"></span>',
      iconSize: [22, 22],
      iconAnchor: [11, 22],
    });
    if (markerRef.current) markerRef.current.setLatLng([value.lat, value.lng]);
    else markerRef.current = L.marker([value.lat, value.lng], { icon }).addTo(map);
    map.panTo([value.lat, value.lng]);
  }, [value]);

  function locate() {
    setMsg(null);
    if (!navigator.geolocation) return setMsg(t("locationDenied"));
    navigator.geolocation.getCurrentPosition(
      (pos) => onChange({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setMsg(t("locationDenied")),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  return (
    <div className="space-y-2">
      <p className="text-base font-semibold">
        {t("pin")}{" "}
        <span className="text-sm font-normal text-muted-foreground">({t("pinHint")})</span>
      </p>
      <div
        ref={el}
        className="h-64 w-full overflow-hidden rounded-card border-2 border-border bg-sky-haze"
        aria-label={t("pin")}
        role="application"
      />
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" variant="secondary" size="sm" onClick={locate}>
          <LocateFixed aria-hidden />
          {t("useLocation")}
        </Button>
        {value ? (
          <>
            <span className="text-sm font-semibold text-leaf-green" aria-live="polite">
              ✓ {t("pinSet")}
            </span>
            <Button type="button" variant="ghost" size="sm" onClick={() => onChange(null)}>
              <X aria-hidden />
              {t("clearPin")}
            </Button>
          </>
        ) : null}
      </div>
      {msg ? (
        <p role="alert" className="text-sm text-tvk-red-deep">
          {msg}
        </p>
      ) : null}
    </div>
  );
}
