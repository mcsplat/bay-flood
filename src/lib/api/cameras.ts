import { cacheLife } from "next/cache";
import type { TrafficCamera } from "@/types/flood";
import { REGION, cwwpFeed, inRegion } from "@/lib/region";
import { getJson, settled } from "./http";

/**
 * Caltrans CWWP2 CCTV inventory for the region's districts, kept to the region's counties
 * and map envelope. The camera list changes rarely; images update by URL.
 */
const FEEDS = REGION.caltransDistricts.map((d) => cwwpFeed(d, "cctv"));
const COUNTIES = new Set(REGION.counties);

interface CwwpCamera {
  cctv: {
    index: string;
    inService: string;
    location: {
      district: string;
      locationName: string;
      nearbyPlace: string;
      longitude: string;
      latitude: string;
      direction: string;
      county: string;
      route: string;
    };
    imageData: {
      streamingVideoURL?: string;
      static: { currentImageURL: string };
    };
  };
}

const isUrl = (s: string | undefined): s is string => !!s && s.startsWith("https://");

/** "TV102 -- I-580 : West of SR-24" → "I-580: West of SR-24" */
function cleanName(raw: string): string {
  return raw.replace(/^[A-Z]*\d+[A-Z]*\s*--\s*/, "").replace(/\s+:\s+/, ": ").trim();
}

export async function getCameras(): Promise<TrafficCamera[]> {
  "use cache";
  cacheLife("hours");

  const feeds = await settled(FEEDS.map((url) => getJson<{ data: CwwpCamera[] }>(url, { timeoutMs: 30_000 })));
  if (!feeds.length) throw new Error("Caltrans camera feeds unavailable");

  return feeds.flatMap(({ data }) =>
    data.flatMap(({ cctv: c }) => {
      const loc = c.location;
      const lat = Number(loc.latitude);
      const lon = Number(loc.longitude);
      const image = c.imageData.static.currentImageURL;
      if (c.inService !== "true" || !COUNTIES.has(loc.county) || !isUrl(image) || !lat || !lon || !inRegion(lon, lat)) return [];
      return [
        {
          id: `d${loc.district}-${c.index}`,
          name: cleanName(loc.locationName),
          route: loc.route,
          direction: loc.direction,
          county: loc.county,
          nearby: loc.nearbyPlace,
          lat,
          lon,
          imageUrl: image,
          streamUrl: isUrl(c.imageData.streamingVideoURL) ? c.imageData.streamingVideoURL : null,
        },
      ];
    }),
  );
}
