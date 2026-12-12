import type { AppProgress } from "../types/progress";

export function getTodayKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

export function isYesterday(dateKey: string | null, now = new Date()) {
  if (!dateKey) return false;
  const yesterday = new Date(now);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  return dateKey === getTodayKey(yesterday);
}

export function updateStreak(progress: AppProgress, now = new Date()): AppProgress {
  const today = getTodayKey(now);
  if (progress.lastLessonDate === today) return progress;
  return {
    ...progress,
    streak: isYesterday(progress.lastLessonDate, now) ? progress.streak + 1 : 1,
    lastLessonDate: today
  };
}

/** The stored streak stays put until the next round, so a missed day has to read as 0 here. */
export function displayStreak(progress: AppProgress, now = new Date()) {
  const alive = progress.lastLessonDate === getTodayKey(now) || isYesterday(progress.lastLessonDate, now);
  return alive ? progress.streak : 0;
}
