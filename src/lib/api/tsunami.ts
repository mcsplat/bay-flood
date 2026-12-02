import { cacheLife } from "next/cache";
import type { Geometry } from "geojson";
import type { TsunamiZone } from "@/types/flood";
import { REGION_ENVELOPE } from "@/lib/region";
import { queryGeoJson } from "./arcgis";

/**
 * California Tsunami Hazard Areas, from the California Geological Survey and Cal OES:
 * the combined worst-case tsunami for each county, drawn for evacuation planning.
 * They change only when CGS reissues a county map, so cache for days.
 */
const LAYER =
  "https://services2.arcgis.com/zr3KAIbsRSUyARHG/arcgis/rest/services/CA_Tsunami_Hazard_Area/FeatureServer/0";

interface HazardProps {
  OBJECTID: number;
  County: string | null;
  Map_Link: string | null;
}

export async function getTsunamiZones(): Promise<TsunamiZone[]> {
  "use cache";
  cacheLife({ stale: 86_400, revalidate: 86_400, expire: 30 * 86_400 });

  const fc = await queryGeoJson<HazardProps>(
    LAYER,
    {
      // The layer also holds the "outside the hazard area" remainder of each county.
      where: "Evacuate LIKE 'Yes%'",
      geometry: REGION_ENVELOPE,
      geometryType: "esriGeometryEnvelope",
      inSR: "4326",
      spatialRel: "esriSpatialRelIntersects",
      outFields: "OBJECTID,County,Map_Link",
      // ~10 m: close enough to tell which side of a street the line falls on.
      maxAllowableOffset: "0.0001",
      geometryPrecision: "5",
    },
    // The Bay Area query takes ~15 s upstream.
    { timeoutMs: 60_000 },
  );

  return fc.features.flatMap((f) =>
    f.geometry
      ? [
          {
            id: String(f.properties.OBJECTID),
            county: f.properties.County?.trim() ?? "",
            mapUrl: f.properties.Map_Link?.startsWith("https://") ? f.properties.Map_Link : null,
            geometry: f.geometry as Geometry,
          },
        ]
      : [],
  );
}
