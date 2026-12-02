import { cachedJson, errorJson } from "@/lib/http";
import { getEvacuationZones } from "@/lib/api/evacuations";

/** Evacuation orders can change minute to minute: keep the edge copy short. */
export async function GET() {
  try {
    return cachedJson({ zones: await getEvacuationZones(), fetchedAt: new Date().toISOString() }, 60, 120);
  } catch (err) {
    console.error("evacuations", err);
    return errorJson("Evacuation zone data is unavailable", 502);
  }
}
