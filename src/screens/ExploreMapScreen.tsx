import { lazy, Suspense, useMemo, useState } from "react";
import FlagImage from "../components/FlagImage";
import Icon from "../components/Icon";
import { useAppBack } from "../navigation/useAppBack";
import { useGame } from "../state/GameProvider";

const WorldMap = lazy(() => import("../components/WorldMap"));

export default function ExploreMapScreen() {
  const goBack = useAppBack("/library");
  const { countries } = useGame();
  const countryByCode = useMemo(() => new Map(countries.map((country) => [country.code, country])), [countries]);
  const [selectedCode, setSelectedCode] = useState<string | undefined>();
  const selected = selectedCode ? countryByCode.get(selectedCode) : undefined;

  return (
    <main className="p-5">
      <button onClick={goBack} className="icon-btn mb-4" aria-label="Back">
        <Icon name="chevron" size={20} className="rotate-180" />
      </button>
      <h1 className="screen-title">Explore</h1>
      <p className="mt-1 font-bold text-muted">Pan, zoom, and tap a country.</p>
      <div className="mt-5">
        <Suspense fallback={<div className="h-[68vh] min-h-[420px] animate-pulse rounded-[24px] bg-surface shadow-card" />}>
          <WorldMap countries={countries} highlightCode={selected?.code} onCountryTap={setSelectedCode} mapClassName="h-[68vh] min-h-[420px] w-full" />
        </Suspense>
      </div>
      {selected && (
        <section className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-md animate-slide-up safe-bottom rounded-t-[28px] bg-surface px-5 pt-5 shadow-[0_-18px_40px_rgba(38,50,56,0.18)]">
          <div className="mb-4 flex items-start gap-4">
            <FlagImage code={selected.code} name={selected.name} src={selected.flagUrl} className="h-20 w-28 shrink-0 rounded-[18px] bg-surface p-2" />
            <div className="min-w-0 flex-1">
              <div className="flex items-start gap-2">
                <h2 className="min-w-0 flex-1 font-display text-2xl font-extrabold">{selected.name}</h2>
                <button
                  onClick={() => setSelectedCode(undefined)}
                  aria-label="Close country details"
                className="icon-btn"
              >
                <Icon name="close" size={16} />
              </button>
              </div>
              <dl className="mt-2 grid gap-1 text-sm font-bold">
                <div className="flex justify-between gap-3"><dt className="text-muted">Capital</dt><dd className="text-right">{selected.capital ?? "None"}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-muted">Continent</dt><dd className="text-right">{selected.continent}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-muted">Currency</dt><dd className="text-right">{selected.currencyName ?? selected.currencyCode ?? "Unknown"}</dd></div>
              </dl>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
