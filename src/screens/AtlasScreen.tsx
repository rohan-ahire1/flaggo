import { lazy, Suspense, useMemo } from "react";
import { Link } from "react-router-dom";
import AtlasStages from "../components/AtlasStages";
import Icon, { type IconName } from "../components/Icon";
import { atlasCountryStates, atlasSummary } from "@flaggo/core/utils/atlas";
import { useGame } from "../state/GameProvider";

const AtlasGlobe = lazy(() => import("../components/AtlasGlobe"));

const LINKS: { to: string; title: string; detail: string; icon: IconName }[] = [
  { to: "/library", title: "All flags", detail: "Browse and search every flag", icon: "library" },
  { to: "/map/explore", title: "Explore the map", detail: "Spin the world and tap around", icon: "pin" }
];

export default function AtlasScreen() {
  const { countries, progress } = useGame();
  const summary = useMemo(() => atlasSummary(progress, countries), [countries, progress]);
  const states = useMemo(() => atlasCountryStates(progress, countries), [countries, progress]);

  return (
    <main className="p-5">
      <h1 className="screen-title">Atlas</h1>
      <p className="mt-1 font-medium text-muted">{summary.painted} of {summary.total} flags painted, {summary.stageLabel} stage</p>
      <div className="mx-auto mt-4 max-w-[480px]">
        <Suspense fallback={<div className="aspect-square w-full rounded-full bg-map" />}>
          <AtlasGlobe
            interactive
            countries={countries}
            states={states}
            label={`Your globe: ${summary.painted} of ${summary.total} flags painted, ${summary.learning} still being learned.`}
          />
        </Suspense>
      </div>

      <section className="mt-6">
        <h2 className="section-label mb-3">Your four stages</h2>
        <AtlasStages tiers={summary.tiers} />
      </section>

      <div className="mt-6 grid gap-2.5 md:grid-cols-2">
        {LINKS.map((link) => (
          <Link key={link.to} to={link.to} className="flex min-h-[72px] items-center gap-3.5 rounded-2xl bg-surface p-3.5 shadow-card">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-surface2 text-ink">
              <Icon name={link.icon} size={20} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-base font-bold text-ink">{link.title}</span>
              <span className="block text-[13px] font-medium text-muted">{link.detail}</span>
            </span>
            <Icon name="chevron" size={16} className="shrink-0 text-muted" />
          </Link>
        ))}
      </div>
    </main>
  );
}
