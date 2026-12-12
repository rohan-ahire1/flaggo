import { describe, expect, it } from "vitest";
import { ATLAS_POINTS } from "../../data/atlasPoints";
import { countries } from "../../data/countries";
import { lookalikeGroups, lookalikeTips } from "../../data/lookalikes";
import world110m from "../../data/world-110m.json";
import { defaultProgress, type AppProgress, type ReviewState } from "../../types/progress";
import { reviewKey } from "../../types/topic";
import { ATLAS_TOTAL, atlasCountryStates, atlasSummary, isNewlyMastered, lookalikeTip, paintingPrompt } from "../atlas";
import { mapPresentCountries } from "../geo";
import { PROGRESSIVE_STAGES, progressiveTierGroups } from "../progressivePractice";
import { updateReviewState } from "../spacedRepetition";

const NOW = new Date("2026-06-01T12:00:00.000Z").getTime();
const PAST = new Date(NOW - 86400000).toISOString();
const FUTURE = new Date(NOW + 86400000 * 30).toISOString();

function review(code: string, state: Partial<ReviewState>): AppProgress["review"] {
  return {
    [reviewKey(code, "flag")]: {
      countryCode: code,
      topic: "flag",
      box: 1,
      correctCount: 1,
      wrongCount: 0,
      lastSeenAt: PAST,
      nextReviewAt: FUTURE,
      ...state
    }
  };
}

const mastered = { box: 5, correctCount: 6, wrongCount: 1 };

describe("atlas", () => {
  it("counts painted flags out of 200 and names the stage", () => {
    const journey = progressiveTierGroups(countries)["tier-1"];
    const progress = {
      ...defaultProgress,
      review: {
        ...review(journey[0].code, mastered),
        ...review(journey[1].code, { box: 2 }),
        ...review(journey[2].code, { box: 1, nextReviewAt: PAST })
      }
    };
    const summary = atlasSummary(progress, countries, NOW);
    expect(ATLAS_TOTAL).toBe(200);
    expect(summary).toMatchObject({ painted: 1, total: 200, percent: 1, learning: 2, stageLabel: "Flag Scout", complete: false });
  });

  it("marks painted and learning countries and leaves unseen ones out", () => {
    const progress = { ...defaultProgress, review: { ...review("FR", mastered), ...review("BR", { box: 2 }) } };
    const states = atlasCountryStates(progress, countries);
    expect(states.get("FR")).toBe("painted");
    expect(states.get("BR")).toBe("learning");
    expect(states.has("JP")).toBe(false);
  });

  it("gives every country in the 200 a place on the globe", () => {
    const groups = progressiveTierGroups(countries);
    const shaped = new Set(mapPresentCountries(countries, world110m as never).map((country) => country.code));
    const homeless = PROGRESSIVE_STAGES.flatMap((stage) => groups[stage]).filter((country) => !shaped.has(country.code) && !ATLAS_POINTS[country.code]);
    expect(homeless.map((country) => country.code)).toEqual([]);
  });

  it("only spots mastery on the answer that crosses the line", () => {
    const before = { ...defaultProgress, review: review("FR", { box: 4, correctCount: 4, nextReviewAt: PAST }) };
    const after = updateReviewState("FR", "flag", true, before, new Date(NOW));
    expect(isNewlyMastered(before, after, "FR")).toBe(true);
    const again = updateReviewState("FR", "flag", true, after, new Date(NOW));
    expect(isNewlyMastered(after, again, "FR")).toBe(false);
    expect(isNewlyMastered(before, after, "FR", "capital")).toBe(false);
  });

  it("does not paint capitals, only flags", () => {
    const progress = updateReviewState("FR", "capital", true, defaultProgress);
    expect(isNewlyMastered(defaultProgress, progress, "FR")).toBe(false);
  });

  it("words the prompt for each state", () => {
    const base = atlasSummary(defaultProgress, countries, NOW);
    expect(paintingPrompt(base)).toEqual({ title: "Start painting", detail: "8 flags, about 4 minutes" });
    expect(paintingPrompt({ ...base, due: 1 }).detail).toBe("1 flag due, about 1 minute");
    expect(paintingPrompt({ ...base, due: 8 }).detail).toBe("8 flags due, about 4 minutes");
    expect(paintingPrompt({ ...base, due: 23 }).detail).toBe("23 flags due, 4 minutes a round");
    expect(paintingPrompt({ ...base, complete: true }).title).toBe("Keep your atlas fresh");
  });

  it("has a tip for every lookalike, pointing at a flag in the same group", () => {
    lookalikeGroups.forEach((group) => {
      group.forEach((code) => {
        const tip = lookalikeTip(code);
        expect(tip?.tip).toBeTruthy();
        expect(group).toContain(tip?.otherCode);
        expect(tip?.otherCode).not.toBe(code);
      });
    });
    expect(Object.keys(lookalikeTips)).toHaveLength(lookalikeGroups.flat().length);
    expect(lookalikeTip("FR")).toBeNull();
  });
});
