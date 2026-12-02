import { cachedJson, errorJson } from "@/lib/http";
import { getCameras } from "@/lib/api/cameras";

export async function GET() {
  try {
    return cachedJson({ cameras: await getCameras(), fetchedAt: new Date().toISOString() }, 900);
  } catch (err) {
    console.error("cameras", err);
    return errorJson("Caltrans traffic cameras are unavailable", 502);
  }
}
