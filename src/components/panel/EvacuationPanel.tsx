import type { EvacuationZone, Selection } from "@/types/flood";
import { EVAC_ACTION, EVAC_COLOR, EVAC_RANK, EVAC_PLURAL, isStale, zonePlace, ZONE_LOOKUP_URL } from "@/lib/evacuations";
import { formatRelative, formatTime } from "@/lib/format";
import { BackButton } from "./AlertList";
import { Card } from "@/components/ui/Badge";

function Swatch({ color }: { color: string }) {
  return (
    <span
      className="inline-block h-3 w-3 flex-none rounded-[3px] border-2"
      style={{ borderColor: color, background: `repeating-linear-gradient(135deg, ${color}66 0 2px, transparent 2px 5px)` }}
      aria-hidden
    />
  );
}

function Updated({ zone }: { zone: EvacuationZone }) {
  if (!zone.updated) return null;
  return (
    <p className="text-[11px] text-muted">
      County last updated this zone {formatTime(zone.updated)} ({formatRelative(zone.updated)}).
      {isStale(zone) && (
        <span className="font-medium text-amber-700 dark:text-amber-400">
          {" "}
          That&apos;s over a month ago, so this may be left over from an earlier event. Confirm with the county.
        </span>
      )}
    </p>
  );
}

/** Top-of-overview card while any zone in the region is under a warning or order. */
export function EvacuationSummary({ zones, onSelect }: { zones: EvacuationZone[]; onSelect: (s: Selection) => void }) {
  const sorted = [...zones].sort((a, b) => EVAC_RANK[b.status] - EVAC_RANK[a.status]);
  const worst = sorted[0].status;
  const counts = (Object.keys(EVAC_PLURAL) as (keyof typeof EVAC_PLURAL)[])
    .map((s) => [s, zones.filter((z) => z.status === s).length] as const)
    .filter(([, n]) => n > 0);

  return (
    <Card className="space-y-2 border-2" >
      <div style={{ color: EVAC_COLOR[worst] }}>
        <p className="text-xs font-semibold uppercase tracking-wider">Evacuations</p>
        <h2 className="text-lg font-semibold leading-snug">
          {counts.map(([s, n]) => `${n} ${n === 1 ? EVAC_PLURAL[s].replace(/ies$/, "y").replace(/s$/, "") : EVAC_PLURAL[s]}`).join(" · ")}
        </h2>
      </div>
      <p className="text-sm">{EVAC_ACTION[worst]}</p>
      <ul className="-mx-2 divide-y divide-border">
        {sorted.slice(0, 8).map((z) => (
          <li key={z.id}>
            <button
              type="button"
              onClick={() => onSelect({ type: "evacuation", id: z.id })}
              className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-accent"
            >
              <Swatch color={EVAC_COLOR[z.status]} />
              <span className="min-w-0 flex-1 text-sm">
                <span className="font-medium">{z.zoneName}</span>
                <span className="block truncate text-xs text-muted">{zonePlace(z)}</span>
              </span>
              <span className="text-xs font-semibold" style={{ color: EVAC_COLOR[z.status] }}>
                {z.statusLabel.replace(/^Evacuation /, "")}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {sorted.length > 8 && <p className="text-xs text-muted">+{sorted.length - 8} more zones on the map</p>}
      <p className="text-[11px] text-muted">
        Look up your zone on{" "}
        <a href={ZONE_LOOKUP_URL} target="_blank" rel="noreferrer" className="underline">
          Genasys Protect
        </a>
        . Source: county evacuation zones via Cal OES.
      </p>
    </Card>
  );
}

export function EvacuationDetail({ zone: z, onBack }: { zone: EvacuationZone; onBack: () => void }) {
  const color = EVAC_COLOR[z.status];
  return (
    <Card className="space-y-3">
      <BackButton onClick={onBack} />
      <div className="rounded-lg px-3 py-2.5" style={{ background: `${color}14`, color }}>
        <p className="flex items-center gap-2 text-base font-semibold">
          <Swatch color={color} />
          {z.statusLabel}
        </p>
        <p className="mt-1 text-sm font-medium">{EVAC_ACTION[z.status]}</p>
      </div>
      <div>
        <h2 className="text-base font-semibold">{z.zoneName}</h2>
        <p className="text-sm text-muted">{zonePlace(z)}</p>
        {z.reason && <p className="mt-1 text-sm">Reason: {z.reason}</p>}
      </div>
      {z.criticalInfo && (
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Critical information</p>
          <p className="mt-0.5 whitespace-pre-line text-sm font-medium">{z.criticalInfo}</p>
        </div>
      )}
      {z.publicInfo && (
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Official message</p>
          <p className="mt-0.5 whitespace-pre-line text-sm">{z.publicInfo}</p>
        </div>
      )}
      <Updated zone={z} />
      <div className="space-y-1 text-[13px]">
        <p>
          Zone ID <span className="font-mono text-xs">{z.zoneId}</span>
        </p>
        <p>
          <a href={ZONE_LOOKUP_URL} target="_blank" rel="noreferrer" className="font-medium text-accent underline">
            Check this zone on Genasys Protect
          </a>{" "}
          for the latest status and directions.
        </p>
      </div>
      <p className="text-[11px] leading-snug text-muted">
        Follow instructions from local officials. If you&apos;re told to leave, go, and never drive through flooded roads.
        Call 911 if you&apos;re in danger.
      </p>
    </Card>
  );
}
