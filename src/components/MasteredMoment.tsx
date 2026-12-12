import { lazy, Suspense, useMemo } from "react";
import type { Country } from "@flaggo/core/types/country";
import { atlasCountryStates, atlasSummary, lookalikeTip } from "@flaggo/core/utils/atlas";
import { useGame } from "../state/GameProvider";
import FlagImage from "./FlagImage";
import Icon from "./Icon";
import { useDialogFocus } from "./useDialogFocus";

const AtlasGlobe = lazy(() => import("./AtlasGlobe"));

export default function MasteredMoment({ country, xp, onNext }: { country: Country; xp: number; onNext: () => void }) {
  const { countries, progress } = useGame();
  const { shellRef, initialFocusRef } = useDialogFocus(true, onNext);
  const summary = useMemo(() => atlasSummary(progress, countries), [countries, progress]);
  const states = useMemo(() => atlasCountryStates(progress, countries), [countries, progress]);
  const tip = lookalikeTip(country.code);
  const lookalike = tip ? countries.find((item) => item.code === tip.otherCode) : undefined;

  return (
    <div
      ref={shellRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="mastered-title"
      className="fixed inset-0 z-50 overflow-y-auto bg-paper"
    >
      <div className="relative mx-auto flex min-h-full max-w-md flex-col overflow-hidden">
        <div className="relative h-[min(420px,46dvh)] shrink-0 overflow-hidden" aria-hidden>
          <div className="absolute left-1/2 top-[-44px] w-[460px] -translate-x-1/2">
            <Suspense fallback={<div className="aspect-square w-full rounded-full bg-map" />}>
              <AtlasGlobe countries={countries} states={states} focus={country.code} label="" />
            </Suspense>
          </div>
        </div>
        <p className="absolute right-[18px] top-[calc(min(420px,46dvh)-98px)] z-20 flex -rotate-[7deg] animate-fade-in items-center gap-[7px] rounded-xl bg-accent px-3.5 py-2.5 font-display text-xl font-extrabold tracking-[0.04em] text-onAccent shadow-stamp">
          <Icon name="check" size={19} weight="bold" />
          MASTERED
        </p>
        <section className="relative z-10 -mt-7 flex flex-1 flex-col gap-[18px] rounded-t-[28px] bg-paper px-5 pb-6 pt-6">
          <div>
            <h1 id="mastered-title" className="font-display text-[46px] font-extrabold leading-none tracking-[-0.03em] text-ink">
              {country.name}
            </h1>
            {country.capital && <p className="mt-1 font-medium text-muted">Capital: {country.capital}</p>}
          </div>

          {tip && lookalike && (
            <div className="flex items-center gap-3 rounded-2xl bg-surface p-3 shadow-card">
              <span className="flex shrink-0 gap-1.5">
                <FlagImage code={country.code} name={country.name} src={country.flagUrl} framed={false} className="h-9 w-[54px] rounded ring-1 ring-line" />
                <FlagImage code={lookalike.code} name={lookalike.name} src={lookalike.flagUrl} framed={false} className="h-9 w-[54px] rounded ring-1 ring-line" />
              </span>
              <p className="text-[15px] font-medium leading-[1.3] text-ink">{tip.tip}</p>
            </div>
          )}

          <div>
            <div className="mb-2 flex items-center justify-between text-[15px]">
              <span className="font-semibold text-ink">{summary.painted} of {summary.total} flags painted</span>
              {xp > 0 && <span className="font-bold text-accentDeep">+{xp} XP</span>}
            </div>
            <div role="img" aria-label={`${summary.percent} percent of flags painted`} className="h-2 overflow-hidden rounded bg-track">
              <div className="h-full rounded bg-bar" style={{ width: `${summary.percent}%` }} />
            </div>
          </div>

          <button
            ref={initialFocusRef}
            onClick={onNext}
            className="mt-auto flex min-h-[62px] items-center justify-center gap-2 rounded-[18px] bg-accent px-5 font-display text-[21px] font-extrabold text-onAccent"
          >
            Next flag
            <Icon name="arrow" size={21} weight="bold" />
          </button>
        </section>
      </div>
    </div>
  );
}
