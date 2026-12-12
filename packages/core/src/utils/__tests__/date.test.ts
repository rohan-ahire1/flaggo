import { describe, expect, it } from "vitest";
import { defaultProgress } from "../../types/progress";
import { displayStreak, updateStreak } from "../date";

const day = (value: string) => new Date(`${value}T12:00:00.000Z`);

describe("streak", () => {
  it("starts at one, grows on the next day and holds within a day", () => {
    const first = updateStreak(defaultProgress, day("2026-06-01"));
    expect(first).toMatchObject({ streak: 1, lastLessonDate: "2026-06-01" });
    expect(updateStreak(first, day("2026-06-01"))).toBe(first);
    expect(updateStreak(first, day("2026-06-02")).streak).toBe(2);
  });

  it("resets after a missed day", () => {
    const progress = { ...defaultProgress, streak: 9, lastLessonDate: "2026-06-01" };
    expect(updateStreak(progress, day("2026-06-03")).streak).toBe(1);
  });

  it("crosses a month end", () => {
    const progress = { ...defaultProgress, streak: 3, lastLessonDate: "2026-05-31" };
    expect(updateStreak(progress, day("2026-06-01")).streak).toBe(4);
  });

  it("shows zero once a day is missed, before the next round", () => {
    const progress = { ...defaultProgress, streak: 9, lastLessonDate: "2026-06-01" };
    expect(displayStreak(progress, day("2026-06-01"))).toBe(9);
    expect(displayStreak(progress, day("2026-06-02"))).toBe(9);
    expect(displayStreak(progress, day("2026-06-03"))).toBe(0);
    expect(displayStreak(defaultProgress, day("2026-06-03"))).toBe(0);
  });
});
