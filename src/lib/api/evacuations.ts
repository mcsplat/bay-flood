import { cacheLife } from "next/cache";
import type { Feature, FeatureCollection, Geometry, Position } from "geojson";
import type { EvacuationStatus, EvacuationZone } from "@/types/flood";
import { REGION_ENVELOPE } from "@/lib/region";
import { getJson } from "./http";

/**
 * Cal OES statewide evacuation layer: every county's evacuation zones (mostly Genasys
 * Protect, formerly Zonehaven) combined and refreshed every few minutes. It only lists
 * zones under a warning, order, advisory or shelter-in-place, so it's usually empty.
 */
const SERVICE =
  "https://services.arcgis.com/BLN4oKB0N1YSgvY8/arcgis/rest/services/CA_EVACUATIONS_CalOESHosted_view/FeatureServer/0/query";


interface ZoneProps {
  OBJECTID: number;
  COUNTY: string | null;
  CITY: string | null;
  ZONE_NAME: string | null;
  ZONE_ID: string | null;
  STATUS: string | null;
  EVENT_TYPE: string | null;
  CRITICAL_INFO: string | null;
  PUBLIC_INFO: string | null;
  NOTES: string | null;
  EDIT_DATE: number | null;
}

/** Map county wording to a status, or null for zones that are back to normal. */
export function evacuationStatus(raw: string | null): EvacuationStatus | null {
  const s = (raw ?? "").toLowerCase();
  if (!s || /normal|lifted|clear|repopulat/.test(s)) return null;
  if (s.includes("order")) return "order";
  if (s.includes("warning")) return "warning";
  if (s.includes("shelter")) return "shelter";
  if (s.includes("advisory")) return "advisory";
  return null;
}

const titleCase = (s: string) =>
  s === s.toUpperCase() ? s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()) : s;
const clean = (s: string | null | undefined) => {
  const t = (s ?? "").trim();
  return t && t.toLowerCase() !== "none" && t.toLowerCase() !== "null" ? t : null;
};

function center(g: Geometry): [number, number] | null {
  const pts: Position[] =
    g.type === "Polygon" ? g.coordinates.flat() : g.type === "MultiPolygon" ? g.coordinates.flat(2) : [];
  if (!pts.length) return null;
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
}

export function toZone(f: Feature<Geometry | null, ZoneProps>): EvacuationZone | null {
  const p = f.properties;
  const status = evacuationStatus(p.STATUS);
  if (!status || !f.geometry) return null;
  const c = center(f.geometry);
  if (!c) return null;
  const zoneId = clean(p.ZONE_ID) ?? `zone-${p.OBJECTID}`;
  const notes = clean(p.NOTES);
  // NOTES is sometimes a one-word reason ("Flooding"), sometimes the sheriff's full message.
  const shortNote = notes && notes.length <= 40 ? notes : null;
  const city = clean(p.CITY);
  return {
    id: zoneId,
    status,
    statusLabel: clean(p.STATUS)!,
    county: titleCase(clean(p.COUNTY) ?? ""),
    // Some counties put a short code here ("CAS"); only keep real place names.
    city: city && !/^[A-Z0-9]{1,4}$/.test(city) ? titleCase(city) : "",
    zoneName: clean(p.ZONE_NAME) ?? fallbackName(zoneId, clean(p.COUNTY)),
    zoneId,
    reason: clean(p.EVENT_TYPE) ?? shortNote,
    criticalInfo: clean(p.CRITICAL_INFO),
    publicInfo: clean(p.PUBLIC_INFO) ?? (notes && !shortNote ? notes : null),
    updated: p.EDIT_DATE ? new Date(p.EDIT_DATE).toISOString() : null,
    geometry: f.geometry,
    lon: c[0],
    lat: c[1],
  };
}

/**
 * When the county gives no name, use the ID's last part: "US-CA-XLA-CAS-OAKCANYON" → "Zone OAKCANYON".
 * Orange County repeats its name in the ID ("US-CA-Orange3851"), so drop it: "Zone 3851".
 */
function fallbackName(zoneId: string, county: string | null): string {
  let tail = zoneId.split("-").pop() ?? zoneId;
  const word = county?.replace(/\s+/g, "");
  if (word && tail.toLowerCase().startsWith(word.toLowerCase()) && /^\d/.test(tail.slice(word.length))) {
    tail = tail.slice(word.length);
  }
  return `Zone ${tail}`;
}

const RANK: Record<EvacuationStatus, number> = { order: 3, shelter: 2, warning: 1, advisory: 0 };

/**
 * Evacuation zones in the region. `bbox` exists so the scripted tests can point at
 * an area with active zones; the app always uses the region envelope.
 */
export async function getEvacuationZones(bbox: string = REGION_ENVELOPE): Promise<EvacuationZone[]> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 120, expire: 3600 });

  const params = new URLSearchParams({
    where: "1=1",
    geometry: bbox,
    geometryType: "esriGeometryEnvelope",
    inSR: "4326",
    spatialRel: "esriSpatialRelIntersects",
    outFields: "OBJECTID,COUNTY,CITY,ZONE_NAME,ZONE_ID,STATUS,EVENT_TYPE,CRITICAL_INFO,PUBLIC_INFO,NOTES,EDIT_DATE",
    outSR: "4326",
    // ~20 m simplification keeps big zones small enough to poll on a phone.
    maxAllowableOffset: "0.0002",
    geometryPrecision: "5",
    resultRecordCount: "2000",
    f: "geojson",
  });
  const fc = await getJson<FeatureCollection<Geometry | null, ZoneProps>>(`${SERVICE}?${params}`, { timeoutMs: 20_000 });
  return fc.features
    .map(toZone)
    .filter((z): z is EvacuationZone => z != null)
    .sort((a, b) => RANK[b.status] - RANK[a.status]);
}
