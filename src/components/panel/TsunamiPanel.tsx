import type { FloodAlert, Selection, TsunamiZone } from "@/types/flood";
import { TSUNAMI_COLOR, TSUNAMI_INFO_URL, tsunamiAction } from "@/lib/tsunami";
import { formatTime } from "@/lib/format";
import { BackButton } from "./AlertList";
import { Card } from "@/components/ui/Badge";

function Swatch() {
  return (
    <span
      className="inline-block h-3 w-3 flex-none rounded-[3px] border-2 border-dashed"
      style={{ borderColor: TSUNAMI_COLOR, background: `${TSUNAMI_COLOR}40` }}
      aria-hidden
    />
  );
}

/** Top-of-overview card while a tsunami warning, advisory or watch is in effect. */
export function TsunamiAlertCard({ alert, onSelect }: { alert: FloodAlert; onSelect: (s: Selection) => void }) {
  const warning = alert.kind === "warning";
  return (
    <Card className={warning ? "space-y-2 border-2 border-red-600/70" : "space-y-2"}>
      <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: warning ? "#dc2626" : TSUNAMI_COLOR }}>
        Tsunami
      </p>
      <h2 className="text-lg font-semibold leading-snug">{alert.event} in effect</h2>
      <p className="text-sm">{tsunamiAction(alert)}</p>
      <p className="flex items-center gap-2 text-xs text-muted">
        <Swatch />
        Tsunami Hazard Areas are shown on the map.
      </p>
      <button
        type="button"
        onClick={() => onSelect({ type: "alert", id: alert.id })}
        className="text-sm font-medium text-accent underline-offset-2 hover:underline"
      >
        Read the full NWS alert
      </button>
    </Card>
  );
}

export function TsunamiDetail({ zone, alert, onBack }: { zone: TsunamiZone; alert: FloodAlert | null; onBack: () => void }) {
  return (
    <Card className="space-y-3">
      <BackButton onClick={onBack} />
      <div className="rounded-lg px-3 py-2.5" style={{ background: `${TSUNAMI_COLOR}14` }}>
        <p className="flex items-center gap-2 text-base font-semibold" style={{ color: TSUNAMI_COLOR }}>
          <Swatch />
          Tsunami Hazard Area
        </p>
        <p className="mt-0.5 text-sm text-muted">{zone.county ? `${zone.county} County` : "California"}</p>
      </div>
      {alert ? (
        <div className="rounded-lg border border-red-600/40 bg-red-600/10 px-3 py-2.5">
          <p className="text-sm font-semibold text-red-700 dark:text-red-400">
            {alert.event} in effect{alert.ends ? ` until ${formatTime(alert.ends)}` : ""}
          </p>
          <p className="mt-1 text-sm">{tsunamiAction(alert)}</p>
        </div>
      ) : (
        <p className="text-sm text-muted">No tsunami alert is in effect.</p>
      )}
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">If you&apos;re here</p>
        <p className="mt-0.5 text-sm">{tsunamiAction(null)}</p>
      </div>
      <p className="text-sm">
        This is the area that could flood in the largest tsunami expected here. It&apos;s where to leave, and where not to
        go, during a Tsunami Warning.
      </p>
      <div className="space-y-1 text-[13px]">
        {zone.mapUrl && (
          <p>
            <a href={zone.mapUrl} target="_blank" rel="noreferrer" className="font-medium text-accent underline">
              {zone.county ? `${zone.county} County` : "County"} tsunami map (PDF)
            </a>
          </p>
        )}
        <p>
          <a href={TSUNAMI_INFO_URL} target="_blank" rel="noreferrer" className="font-medium text-accent underline">
            Look up an address on the state&apos;s tsunami maps
          </a>
        </p>
      </div>
      <p className="text-[11px] leading-snug text-muted">
        Source: California Geological Survey and Cal OES Tsunami Hazard Areas, for evacuation planning. Not for real estate or
        legal use. Follow instructions from local officials.
      </p>
    </Card>
  );
}
