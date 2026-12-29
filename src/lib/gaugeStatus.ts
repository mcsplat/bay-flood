import type { FloodCategory, GaugeSummary } from "@/types/flood";
import { CATEGORY_COLOR, CATEGORY_LABEL, rank } from "@/lib/categories";
import { formatTime } from "@/lib/format";

const SHORT: Partial<Record<FloodCategory, string>> = { action: "High", minor: "Minor", moderate: "Moderate", major: "Major" };

/** Readings arrive up to an hour late, so keep a forecast peak until a reading can confirm it. */
const READING_LAG = 60 * 60_000;

export interface GaugeStatus {
  /** What the latest reading says */
  now: FloodCategory;
  /** The official forecast peak, only when it's worse than the latest reading and still to come */
  ahead: { category: FloodCategory; time: string } | null;
  /** Worst of the two, for sorting */
  rank: number;
  /** Never presents a forecast as current: "Moderate flooding forecast", or "Minor now, major forecast" */
  label: string;
  /** When the forecast peak is due: "Wed 4:00 AM" */
  when: string | null;
  /** Color of the worst level, now or ahead */
  color: string;
  /** Color of the level right now */
  nowColor: string;
}

export function gaugeStatus(g: GaugeSummary, at = Date.now()): GaugeStatus {
  const now = g.observed?.category ?? "unknown";
  const f = g.forecast;
  const coming = f && rank(f.category) >= 1 && rank(f.category) > rank(now) && Date.parse(f.time) > at - READING_LAG;
  const ahead = coming ? { category: f.category, time: f.time } : null;
  const shown = ahead?.category ?? now;
  const current = g.observed ? CATEGORY_LABEL[now] : "No current reading";
  return {
    now,
    ahead,
    rank: rank(shown),
    label: !ahead
      ? current
      : rank(now) >= 1
        ? `${SHORT[now]} now, ${SHORT[ahead.category]!.toLowerCase()} forecast`
        : `${CATEGORY_LABEL[ahead.category]} forecast`,
    when: ahead ? formatTime(ahead.time) : null,
    color: CATEGORY_COLOR[shown],
    nowColor: CATEGORY_COLOR[now],
  };
}
