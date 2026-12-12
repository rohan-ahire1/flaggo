import { lazy, Suspense, useMemo } from "react";
import { Link } from "react-router-dom";
import AtlasStages from "../components/AtlasStages";
import Icon from "../components/Icon";
import { atlasCountryStates, atlasSummary, paintingPrompt } from "@flaggo/core/utils/atlas";
import { DAILY_QUESTION_COUNT, dateKey } from "@flaggo/core/utils/dailyChallenge";
import { displayStreak } from "@flaggo/core/utils/date";
import { useGame } from "../state/GameProvider";

const AtlasGlobe = lazy(() => import("../components/AtlasGlobe"));

export default function HomeScreen() {
  const { countries, progress } = useGame();
  const summary = useMemo(() => atlasSummary(progress, countries), [countries, progress]);
  const states = useMemo(() => atlasCountryStates(progress, countries), [countries, progress]);
  const prompt = paintingPrompt(summary);
  const dailyResult = progress.daily.history[dateKey()];
  const streak = displayStreak(progress);
  const streakLabel = `${streak} ${streak === 1 ? "day" : "days"}`;

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-center lg:gap-12 lg:px-12 lg:py-10">
      <section className="relative h-[min(490px,56dvh)] overflow-hidden lg:order-2 lg:h-auto lg:overflow-visible">
        <header className="relative z-10 flex h-16 items-center justify-between px-5 lg:hidden">
          <p className="font-display text-[26px] font-extrabold tracking-[-0.03em] text-ink">flaggo</p>
          <p className="flex h-9 items-center gap-1.5 rounded-[18px] bg-surface px-3 text-[15px] font-bold text-ink shadow-card">
            <Icon name="flame" size={16} className="text-accentDeep" />
            <span className="sr-only">Streak: </span>
            {streakLabel}
          </p>
        </header>
        <div className="absolute left-1/2 top-[62px] w-[470px] -translate-x-1/2 lg:static lg:mx-auto lg:w-full lg:max-w-[760px] lg:translate-x-0">
          <Suspense fallback={<div className="aspect-square w-full rounded-full bg-map" />}>
            <AtlasGlobe
              interactive
              countries={countries}
              states={states}
              label={`Your globe: ${summary.painted} of ${summary.total} flags painted, ${summary.learning} still being learned.`}
            />
          </Suspense>
        </div>
      </section>

      <section className="relative z-10 -mt-7 flex flex-col gap-3.5 rounded-t-[28px] bg-paper px-5 pb-5 pt-5 lg:order-1 lg:mt-0 lg:gap-[22px] lg:rounded-none lg:bg-transparent lg:p-0">
        <p className="hidden items-center gap-2 text-lg font-bold text-ink lg:flex">
          <Icon name="flame" size={18} className="text-accentDeep" />
          {streak} day streak
        </p>
        <div className="flex items-end gap-2.5 lg:flex-col lg:items-start">
          <h1 className="font-display text-[64px] font-extrabold leading-[0.86] tracking-[-0.04em] text-ink lg:text-[7rem]">
            {summary.painted}
          </h1>
          <p className="text-[15px] font-medium leading-tight text-muted lg:text-xl">
            <span className="block">of {summary.total} flags painted</span>
            <span className="block">{summary.stageLabel} stage</span>
          </p>
        </div>
        <div
          role="img"
          aria-label={`${summary.percent} percent of flags painted`}
          className="h-2 overflow-hidden rounded bg-track"
        >
          <div className="h-full rounded bg-bar transition-all duration-500" style={{ width: `${summary.percent}%` }} />
        </div>

        <Link
          to="/arcade?mode=progressive&start=1"
          className="flex min-h-[66px] items-center justify-between gap-3 rounded-[18px] bg-accent px-5 py-2 text-onAccent transition-transform active:scale-[0.99] lg:min-h-[76px]"
        >
          <span>
            <span className="block font-display text-[21px] font-extrabold tracking-[-0.01em]">{prompt.title}</span>
            <span className="block text-sm font-semibold">{prompt.detail}</span>
          </span>
          <Icon name="arrow" size={22} weight="bold" />
        </Link>

        <div className="grid grid-cols-2 gap-2.5">
          <Link to="/daily" className="flex min-h-[68px] flex-col justify-center rounded-2xl bg-surface px-3.5 py-2 shadow-card">
            <span className="text-base font-bold text-ink">Daily challenge</span>
            <span className="text-[13px] font-medium text-muted">
              {dailyResult ? `${dailyResult.score}/${dailyResult.total} today` : `${DAILY_QUESTION_COUNT} questions, not played`}
            </span>
          </Link>
          <Link to="/kids" className="flex min-h-[68px] flex-col justify-center rounded-2xl bg-surface px-3.5 py-2 shadow-card">
            <span className="text-base font-bold text-ink">Kids Mode</span>
            <span className="text-[13px] font-medium text-muted">Play with a kid</span>
          </Link>
        </div>

        <section className="hidden lg:block">
          <h2 className="section-label mb-3">Your four stages</h2>
          <AtlasStages tiers={summary.tiers} />
        </section>
      </section>
    </div>
  );
}
