import { cachedJson, errorJson } from "@/lib/http";
import { getTsunamiZones } from "@/lib/api/tsunami";

export async function GET() {
  try {
    // Static hazard maps: cache at the edge for a day, serve stale for a week.
    return cachedJson({ zones: await getTsunamiZones(), fetchedAt: new Date().toISOString() }, 86_400, 604_800);
  } catch (err) {
    console.error("tsunami", err);
    return errorJson("Tsunami hazard maps are unavailable", 502);
  }
}
