import type { FloodAlert } from "@/types/flood";

/** Tsunami Hazard Areas: cyan, with a dashed edge, so they read as a planning map, not an alert. */
export const TSUNAMI_COLOR = "#0891b2";

/** CGS statewide tsunami maps and the lookup by address. */
export const TSUNAMI_INFO_URL = "https://www.conservation.ca.gov/cgs/tsunami/maps";

export const isTsunamiAlert = (a: FloodAlert) => /tsunami/i.test(a.event);

/** The most serious tsunami alert in effect, if any: warning, then advisory, then watch. */
export function activeTsunamiAlert(alerts: FloodAlert[]): FloodAlert | null {
  const order = ["warning", "advisory", "watch", "statement"];
  return (
    alerts.filter(isTsunamiAlert).sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind))[0] ?? null
  );
}

/** What to do, in NWS and Cal OES wording, for the alert in effect (or none). */
export function tsunamiAction(alert: FloodAlert | null): string {
  if (alert?.kind === "warning") {
    return "Leave this area now. Go on foot to high ground or inland, outside the hazard area, and stay there until officials say it's safe.";
  }
  if (alert?.kind === "advisory") {
    return "Strong currents and dangerous waves are expected. Get out of the water and move away from beaches, harbors and marinas.";
  }
  if (alert?.kind === "watch") {
    return "A tsunami is possible. Be ready to leave this area quickly if a warning is issued.";
  }
  return "If you feel a strong or long earthquake here, or a Tsunami Warning is issued, go on foot to high ground or inland right away. Don't wait for an official order.";
}
