import { lookalikeTips } from "../data/lookalikes";
import type { Country } from "../types/country";
import type { AppProgress } from "../types/progress";
import { reviewKey, type Topic } from "../types/topic";
import {
  PROGRESSIVE_STAGE_LABELS,
  PROGRESSIVE_STAGES,
  PROGRESSIVE_TIER_SIZE,
  progressiveResults
} from "./progressivePractice";
import { getDueCountries, isMasteredReview } from "./spacedRepetition";

export const ATLAS_TOTAL = PROGRESSIVE_TIER_SIZE * PROGRESSIVE_STAGES.length;
export const PAINTING_ROUND_SIZE = 8;
const SECONDS_PER_FLAG = 30;

export type AtlasCountryState = "painted" | "learning";

/** Painted = flag mastered, learning = flag seen but not mastered yet. Unseen countries are left out. */
export function atlasCountryStates(progress: AppProgress, countries: Country[]) {
  const states = new Map<string, AtlasCountryState>();
  countries.forEach((country) => {
    const state = progress.review[reviewKey(country.code, "flag")];
    if (state) states.set(country.code, isMasteredReview(state) ? "painted" : "learning");
  });
  return states;
}

export function atlasSummary(progress: AppProgress, countries: Country[], now = Date.now()) {
  const results = progressiveResults(progress, countries, now);
  const painted = results.mastered;
  return {
    painted,
    total: ATLAS_TOTAL,
    percent: Math.round((painted / ATLAS_TOTAL) * 100),
    stage: results.stage,
    stageLabel: PROGRESSIVE_STAGE_LABELS[results.stage],
    tiers: results.tiers,
    learning: results.seen - painted,
    due: getDueCountries(progress, countries, "flag").length,
    complete: painted >= ATLAS_TOTAL
  };
}

export type AtlasSummary = ReturnType<typeof atlasSummary>;

export function isNewlyMastered(before: AppProgress, after: AppProgress, code: string, topic: Topic = "flag") {
  if (topic !== "flag") return false;
  const key = reviewKey(code, "flag");
  return !isMasteredReview(before.review[key]) && isMasteredReview(after.review[key]);
}

function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

function minutes(flags: number) {
  return Math.max(1, Math.round((flags * SECONDS_PER_FLAG) / 60));
}

export function paintingPrompt(summary: AtlasSummary) {
  const roundTime = plural(minutes(PAINTING_ROUND_SIZE), "minute");
  if (summary.due > PAINTING_ROUND_SIZE) {
    return { title: "Keep painting", detail: `${plural(summary.due, "flag")} due, ${roundTime} a round` };
  }
  if (summary.due > 0) {
    return { title: "Keep painting", detail: `${plural(summary.due, "flag")} due, about ${plural(minutes(summary.due), "minute")}` };
  }
  if (summary.complete) return { title: "Keep your atlas fresh", detail: `${PAINTING_ROUND_SIZE} flags, about ${roundTime}` };
  const title = summary.painted + summary.learning > 0 ? "Keep painting" : "Start painting";
  return { title, detail: `${PAINTING_ROUND_SIZE} flags, about ${roundTime}` };
}

export function lookalikeTip(code: string) {
  return lookalikeTips[code] ?? null;
}
