import type { EvacuationStatus, EvacuationZone } from "@/types/flood";
import { REGION } from "@/lib/region";

/** Evacuation wording and colors shared by the map, labels, sheet header and panel. */

export const EVAC_COLOR: Record<EvacuationStatus, string> = {
  order: "#b91c1c",
  shelter: "#7c3aed",
  warning: "#d97706",
  advisory: "#a16207",
};

export const EVAC_RANK: Record<EvacuationStatus, number> = { order: 3, shelter: 2, warning: 1, advisory: 0 };

/** What the status means, in the words emergency managers use. */
export const EVAC_ACTION: Record<EvacuationStatus, string> = {
  order: "Leave now. There is an immediate threat to life.",
  shelter: "Stay indoors. Leaving is more dangerous than staying.",
  warning: "Get ready to leave. Go now if you need extra time, have pets or livestock.",
  advisory: "Be ready. Conditions could become dangerous.",
};

export const EVAC_PLURAL: Record<EvacuationStatus, string> = {
  order: "Evacuation Orders",
  shelter: "Shelter-in-place orders",
  warning: "Evacuation Warnings",
  advisory: "Evacuation Advisories",
};

const STALE_DAYS = 30;

/** Zones nobody has touched in a month may be left over from an old event. */
export function isStale(z: EvacuationZone, now = Date.now()): boolean {
  return !!z.updated && now - Date.parse(z.updated) > STALE_DAYS * 86_400_000;
}

/** "Unincorporated Castaic · Los Angeles County" */
export function zonePlace(z: EvacuationZone): string {
  return [z.city, z.county && `${z.county} County`].filter(Boolean).join(" · ");
}

/** Worst status first, then a count: "2 Evacuation Orders" for the sheet header. */
export function evacuationHeadline(zones: EvacuationZone[]): { status: EvacuationStatus; text: string } | null {
  if (!zones.length) return null;
  const worst = zones.reduce((a, b) => (EVAC_RANK[b.status] > EVAC_RANK[a.status] ? b : a)).status;
  const n = zones.filter((z) => z.status === worst).length;
  const label = n === 1 ? EVAC_PLURAL[worst].replace(/ies$/, "y").replace(/s$/, "") : EVAC_PLURAL[worst];
  return { status: worst, text: `${n === 1 ? "" : `${n} `}${label}${n === 1 ? ` in ${zones.find((z) => z.status === worst)!.county || REGION.place}` : ""}` };
}

/** Genasys Protect, where residents of most California counties look up their zone and its status. */
export const ZONE_LOOKUP_URL = "https://protect.genasys.com/";
