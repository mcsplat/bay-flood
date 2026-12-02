"use client";

import { useEffect, useState } from "react";
import type { TsunamiZone } from "@/types/flood";

/**
 * Tsunami Hazard Areas, fetched once the layer is first shown (they're a few hundred KB and
 * never change during a visit). Stays loaded after that, so toggling is instant.
 */
export function useTsunamiZones(enabled: boolean): TsunamiZone[] {
  const [zones, setZones] = useState<TsunamiZone[] | null>(null);
  const wanted = enabled || zones !== null;

  useEffect(() => {
    if (!wanted || zones !== null) return;
    const ctrl = new AbortController();
    fetch("/api/tsunami", { signal: ctrl.signal })
      .then((r) => (r.ok ? (r.json() as Promise<{ zones: TsunamiZone[] }>) : Promise.reject(new Error(String(r.status)))))
      .then((d) => setZones(d.zones))
      .catch(() => {
        // Leave it unloaded; the next time the layer is switched on we try again.
      });
    return () => ctrl.abort();
  }, [wanted, zones]);

  return zones ?? [];
}
