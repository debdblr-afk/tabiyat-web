"use client";

import * as React from "react";

import "leaflet/dist/leaflet.css";

export function ClinicMap({
  lat,
  lng,
  name,
  address,
}: {
  lat: number;
  lng: number;
  name: string;
  address: string;
}) {
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    let cancelled = false;
    let map: import("leaflet").Map | null = null;

    void import("leaflet").then((leafletModule) => {
      if (cancelled || !containerRef.current) return;
      const L = leafletModule.default ?? leafletModule;

      map = L.map(containerRef.current, {
        center: [lat, lng],
        zoom: 15,
        scrollWheelZoom: false,
        attributionControl: true,
      });

      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);

      L.circleMarker([lat, lng], {
        radius: 9,
        color: "#0f766e",
        weight: 3,
        fillColor: "#0f766e",
        fillOpacity: 1,
      })
        .addTo(map)
        .bindPopup(
          `<strong>${escapeHtml(name)}</strong><br/><span>${escapeHtml(address)}</span>`,
        )
        .openPopup();
    });

    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [lat, lng, name, address]);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={`Map showing ${name} at ${address}`}
      className="h-[240px] w-full rounded-[10px] border border-line bg-[#efede7]"
    />
  );
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
