"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import type { Map as MlMap, Marker } from "maplibre-gl";
import { cn } from "@/lib/format";
import { useIsMobile } from "@/hooks/useIsMobile";
import { REGION, SISTER, inRegion, regionAt } from "@/lib/region";

type MapLib = typeof import("maplibre-gl");
type Status = "idle" | "locating" | "located" | "error";


export interface LocateState {
  supported: boolean;
  status: Status;
  message: string | null;
  locate: () => void;
  dismiss: () => void;
}

/**
 * Hand-off between the two sites: "#here=lat,lon" on the other site's URL. A fragment never
 * leaves the browser (it isn't sent to the server or logged), so the position stays private,
 * and the other site can fly in without asking for location permission a second time.
 */
const HANDOFF = /^#here=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)$/;

/**
 * "Use my location": asks the browser once, flies the map there, and drops a
 * "you are here" dot. If you're in the other region, it takes you to that site instead,
 * which does the same fly-in there.
 */
export function useLocate(map: RefObject<MlMap | null>, ml: RefObject<MapLib | null>, ready: boolean): LocateState {
  const [supported, setSupported] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const marker = useRef<Marker | null>(null);

  useEffect(() => {
    // Detect after mount so server and client render the same markup.
    const id = requestAnimationFrame(() => setSupported("geolocation" in navigator));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(
    () => () => {
      marker.current?.remove();
    },
    [],
  );

  /** Drop the dot and fly there. */
  const showAt = useCallback(
    (lngLat: [number, number]) => {
      const m = map.current;
      const lib = ml.current;
      if (!m || !lib) return;
      if (!marker.current) {
        const el = document.createElement("div");
        el.setAttribute("role", "img");
        el.setAttribute("aria-label", "Your location");
        el.className = "user-location-dot";
        marker.current = new lib.Marker({ element: el });
      }
      marker.current.setLngLat(lngLat).addTo(m);
      m.flyTo({ center: lngLat, zoom: Math.max(m.getZoom(), 12.5), speed: 1.6 });
      setStatus("located");
    },
    [map, ml],
  );

  // Arrived from the other site with a position: fly in once the map is ready.
  useEffect(() => {
    if (!ready) return;
    const match = location.hash.match(HANDOFF);
    if (!match) return;
    history.replaceState(null, "", location.pathname + location.search);
    const lngLat: [number, number] = [Number(match[2]), Number(match[1])];
    if (!inRegion(...lngLat)) return;
    // Let the regional view paint first, so the fly-in reads as arriving.
    const id = setTimeout(() => showAt(lngLat), 600);
    return () => clearTimeout(id);
  }, [ready, showAt]);

  const locate = () => {
    if (!ready || !map.current || !ml.current || !("geolocation" in navigator)) return;
    setStatus("locating");
    setMessage(null);

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const lngLat: [number, number] = [coords.longitude, coords.latitude];
        if (regionAt(...lngLat) === SISTER.id) {
          // ~10 m precision is plenty for a map dot.
          setMessage(`You're in ${SISTER.place}. Opening ${SISTER.name}…`);
          window.open(`${SISTER.siteUrl}/#here=${coords.latitude.toFixed(4)},${coords.longitude.toFixed(4)}`, "_self");
          return;
        }
        showAt(lngLat);
        setMessage(
          inRegion(...lngLat) ? null : `You're outside ${REGION.place}. This map only covers flood data for ${REGION.place}.`,
        );
      },
      (err) => {
        setStatus("error");
        setMessage(
          err.code === err.PERMISSION_DENIED
            ? "Location is turned off for this site. Allow it in your browser or phone settings, then try again."
            : err.code === err.TIMEOUT
              ? "Finding your location took too long. Try again, ideally with Wi-Fi or GPS on."
              : "Your location isn't available right now. Try again in a moment.",
        );
      },
      { enableHighAccuracy: true, timeout: 12_000, maximumAge: 60_000 },
    );
  };

  return { supported, status, message, locate, dismiss: () => setMessage(null) };
}

export function LocateButton({ state }: { state: LocateState }) {
  const compact = useIsMobile();
  if (!state.supported) return null;
  const { status, message, locate, dismiss } = state;
  const busy = status === "locating";

  return (
    <div
      className={cn(
        "absolute right-3 z-10 flex flex-col items-end gap-2",
        // Phones: stacked under the round Layers button. Desktop: under the zoom controls.
        compact ? "top-[calc(4.25rem+env(safe-area-inset-top))]" : "top-[calc(5.5rem+env(safe-area-inset-top))]",
      )}
    >
      <button
        type="button"
        onClick={locate}
        disabled={busy}
        aria-label={busy ? "Finding your location" : "Use my location"}
        className={cn(
          "flex items-center gap-2 rounded-full border border-border bg-surface/95 text-xs font-semibold shadow-lg backdrop-blur transition-colors",
          compact ? "h-11 w-11 justify-center" : "px-3.5 py-2",
          "hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-wait",
          status === "located" ? "text-accent" : "text-foreground",
        )}
      >
        <svg width={compact ? 20 : 16} height={compact ? 20 : 16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden className={busy ? "animate-spin" : undefined}>
          <circle cx="12" cy="12" r="4" fill={status === "located" ? "currentColor" : "none"} />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3" strokeLinecap="round" />
          <circle cx="12" cy="12" r="8" />
        </svg>
        {!compact && (busy ? "Finding you…" : "Use my location")}
      </button>
      {message && (
        <p
          role="status"
          className="flex max-w-[15rem] items-start gap-2 rounded-xl border border-border bg-surface/95 px-3 py-2 text-xs leading-snug shadow-lg backdrop-blur"
        >
          <span className="flex-1">{message}</span>
          <button type="button" onClick={dismiss} aria-label="Dismiss" className="-m-0.5 p-0.5 text-muted hover:text-foreground">
            ✕
          </button>
        </p>
      )}
    </div>
  );
}
