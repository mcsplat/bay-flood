import type { EvacuationZone, TsunamiZone, FloodAlert, GaugeSummary, PowerOutage, RoadClosure, TrafficCamera } from "@/types/flood";
import { EVAC_COLOR, zonePlace } from "@/lib/evacuations";
import { TSUNAMI_COLOR } from "@/lib/tsunami";
import { closureExtent, closureHeadline } from "@/lib/closures";
import { CLOSURE_FILL, CLOSURE_STORM_FILL } from "./mapIcons";
import { ALERT_COLOR, rank } from "@/lib/categories";
import { gaugeStatus } from "@/lib/gaugeStatus";
import { formatTime, trendLabel } from "@/lib/format";
import { CAMERA_COLOR, OUTAGE_COLOR } from "./layers";

/**
 * Short labels for phones, where there's no hover: the first tap on a marker shows one of
 * these, and tapping the label opens the full details in the sheet.
 */
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function label(swatch: string, shape: "dot" | "ring" | "square" | "diamond", title: string, detail: string, action: string): string {
  const radius = shape === "dot" || shape === "ring" ? "999px" : "3px";
  const turn = shape === "diamond" ? ";transform:rotate(45deg) scale(.85)" : "";
  const fill = shape === "ring" ? `background:#fff;border:3px solid ${swatch}` : `background:${swatch}`;
  return `<button type="button" class="tap-label">
    <span class="tap-label-swatch" style="${fill};border-radius:${radius}${turn}" aria-hidden="true"></span>
    <span class="tap-label-text">
      <span class="tap-label-title">${esc(title)}</span>
      <span class="tap-label-detail">${detail}</span>
    </span>
    <span class="tap-label-action">${esc(action)} ›</span>
  </button>`;
}

export function gaugeLabel(g: GaugeSummary): string {
  const s = gaugeStatus(g);
  const reading = g.observed && `${g.observed.stage.toFixed(1)} ${esc(g.unit)}${s.ahead ? " now" : ""}`;
  const trend = trendLabel(g.trend);
  const status = `<span style="color:${s.color};font-weight:600">${esc([s.label, s.when].filter(Boolean).join(" "))}</span>`;
  return label(s.ahead && rank(s.now) < 1 ? s.color : s.nowColor, s.ahead && rank(s.now) < 1 ? "ring" : "dot", g.name, [reading, status, trend && esc(trend)].filter(Boolean).join(" · "), "Details");
}

export function cameraLabel(c: TrafficCamera): string {
  const meta = [c.direction && `${c.direction}bound`, c.nearby].filter(Boolean).map((s) => esc(s!)).join(" · ");
  return label(CAMERA_COLOR, "square", c.name, `Traffic camera${meta ? ` · ${meta}` : ""}`, c.streamUrl ? "View live" : "View");
}

export function outageLabel(o: PowerOutage): string {
  const people = `${o.customers.toLocaleString()} customer${o.customers === 1 ? "" : "s"}`;
  return label(OUTAGE_COLOR, "dot", `⚡ ${o.utility} power outage`, `${people} · since ${esc(formatTime(o.started))}`, "Details");
}

export function alertLabel(a: FloodAlert): string {
  const area = a.areaDesc.length > 70 ? `${a.areaDesc.slice(0, 67).trimEnd()}…` : a.areaDesc;
  return label(ALERT_COLOR[a.kind], "square", a.event, esc(area), "Details");
}

export function closureLabel(c: RoadClosure): string {
  const color = c.stormRelated ? CLOSURE_STORM_FILL : CLOSURE_FILL;
  const reason = c.stormRelated ? `<span style="color:${color};font-weight:600">${esc(c.reason)}</span>` : esc(c.reason);
  const source = c.source === "chp" ? " · CHP report" : "";
  return label(color, "diamond", closureHeadline(c), `${reason}${source} · ${esc(closureExtent(c))}`, "Details");
}

export function evacuationLabel(z: EvacuationZone): string {
  const status = `<span style="color:${EVAC_COLOR[z.status]};font-weight:600">${esc(z.statusLabel)}</span>`;
  return label(EVAC_COLOR[z.status], "square", z.zoneName, [status, esc(zonePlace(z))].filter(Boolean).join(" · "), "What to do");
}

export function tsunamiLabel(z: TsunamiZone): string {
  return label(TSUNAMI_COLOR, "square", "Tsunami Hazard Area", esc(z.county ? `${z.county} County` : "California"), "What to do");
}
