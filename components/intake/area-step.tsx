"use client";

import * as React from "react";
import { LocateFixed, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AREAS } from "@/lib/labels";

export function AreaStep({
  area,
  setArea,
  coords,
  setCoords,
  locationLabel,
  setLocationLabel,
  onBack,
  onSearch,
  onSearchAll,
  clinicName,
}: {
  area: string;
  setArea: (value: string) => void;
  coords: { lat: number; lng: number } | null;
  setCoords: (value: { lat: number; lng: number } | null) => void;
  locationLabel: string;
  setLocationLabel: (value: string) => void;
  onBack: () => void;
  onSearch: () => void;
  onSearchAll: () => void;
  clinicName?: string;
}) {
  const [geoSupported, setGeoSupported] = React.useState(false);
  const [geoStatus, setGeoStatus] = React.useState<
    "idle" | "locating" | "denied" | "error"
  >("idle");
  const [geoMessage, setGeoMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    setGeoSupported(Boolean(navigator.geolocation));
  }, []);

  function useLocation() {
    if (!navigator.geolocation) {
      setGeoStatus("error");
      setGeoMessage("Location isn't available in this browser. Type your area instead.");
      return;
    }

    setGeoStatus("locating");
    setGeoMessage(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({
          lat: Number(position.coords.latitude.toFixed(6)),
          lng: Number(position.coords.longitude.toFixed(6)),
        });
        setArea("");
        setLocationLabel("Using your current location");
        setGeoStatus("idle");
        setGeoMessage(null);
      },
      (error) => {
        setGeoStatus(error.code === error.PERMISSION_DENIED ? "denied" : "error");
        setGeoMessage(
          error.code === error.PERMISSION_DENIED
            ? "Location permission is off. Type your area instead."
            : "We couldn't get your location. Type your area instead.",
        );
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 },
    );
  }

  function clearLocation() {
    setCoords(null);
    setLocationLabel("");
    setGeoStatus("idle");
    setGeoMessage(null);
  }

  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-[0.1em] text-accent">
        Step 2 of 3 · Area
      </p>
      <h1 className="mt-3 text-[32px] font-semibold leading-[1.08] tracking-[-0.03em] sm:text-[40px]">
        Which part of Bengaluru?
      </h1>
      <p className="mt-3 max-w-xl text-base leading-relaxed text-muted">
        We use this only to rank distance. Nothing is shared with a clinic until
        you send a request.
      </p>

      {clinicName ? (
        <p className="mt-4 text-sm text-muted">
          Your default area is set from{" "}
          <span className="font-medium text-ink">{clinicName}</span>. You can
          change it.
        </p>
      ) : null}

      <div className="mt-7">
        <Label htmlFor="area">Area or neighbourhood</Label>
        <Input
          id="area"
          name="area"
          list="bengaluru-areas"
          value={area}
          onChange={(event) => {
            setArea(event.target.value);
            if (event.target.value) {
              setCoords(null);
              setLocationLabel("");
            }
          }}
          placeholder="e.g. Marathahalli"
          autoComplete="off"
          className="mt-2"
          aria-describedby="area-help"
        />
        <datalist id="bengaluru-areas">
          {AREAS.map((item) => (
            <option key={item} value={item} />
          ))}
        </datalist>
        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
          <p id="area-help" className="text-xs text-muted">
            Ten Bengaluru areas are suggested; you can type another.
          </p>
          {geoSupported ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={useLocation}
              disabled={geoStatus === "locating"}
              className="h-8 px-2 text-accent"
            >
              <LocateFixed aria-hidden="true" size={15} />
              {geoStatus === "locating" ? "Locating…" : "Use my location"}
            </Button>
          ) : null}
        </div>

        {coords ? (
          <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-[#cfe5e1] bg-accent-soft px-3 py-1.5 text-xs font-medium text-accent-strong">
            <LocateFixed aria-hidden="true" size={13} />
            {locationLabel || "Using your current location"}
            <button
              type="button"
              onClick={clearLocation}
              className="rounded-full p-0.5 hover:bg-white/60"
              aria-label="Remove current location"
            >
              <X aria-hidden="true" size={13} />
            </button>
          </div>
        ) : null}

        {geoMessage ? (
          <p
            role="status"
            className="mt-3 rounded-[8px] border border-[#efe2c4] bg-amber-soft px-3 py-2 text-xs leading-relaxed text-amber-ink"
          >
            {geoMessage}
          </p>
        ) : null}
      </div>

      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <Button type="button" size="lg" block onClick={onSearch}>
          See clinics
        </Button>
        <Button
          type="button"
          size="lg"
          variant="secondary"
          onClick={onBack}
          className="sm:w-auto"
        >
          Back
        </Button>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onSearchAll}
          className="text-sm text-accent underline-offset-4 hover:underline"
        >
          Search all Bengaluru instead
        </button>
        <span className="text-xs text-muted">
          Results within 6 km, widened to 12 km if needed.
        </span>
      </div>
    </div>
  );
}
