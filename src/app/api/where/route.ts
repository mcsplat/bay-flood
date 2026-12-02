import { regionAt } from "@/lib/region";

/**
 * Which site covers the visitor, from Vercel's city-level IP location. Only the answer
 * ("bay", "socal" or null) leaves the server: no coordinates, nothing logged or stored.
 * Never cached, since it differs per visitor.
 */
export function GET(request: Request) {
  const h = request.headers;
  let lat = Number(h.get("x-vercel-ip-latitude"));
  let lon = Number(h.get("x-vercel-ip-longitude"));

  // Local testing: /api/where?at=34.05,-118.25 stands in for the IP location.
  const at = process.env.NODE_ENV === "development" ? new URL(request.url).searchParams.get("at") : null;
  if (at) [lat, lon] = at.split(",").map(Number);

  const region = h.get("x-vercel-ip-latitude") || at ? regionAt(lon, lat) : null;
  return Response.json({ region }, { headers: { "Cache-Control": "private, no-store" } });
}
