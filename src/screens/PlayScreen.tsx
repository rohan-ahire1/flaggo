import { Link } from "react-router-dom";
import Icon, { type IconName } from "../components/Icon";
import { arcadeKey } from "@flaggo/core/types/arcade";
import { DAILY_QUESTION_COUNT, dateKey } from "@flaggo/core/utils/dailyChallenge";
import { useGame } from "../state/GameProvider";

type Mode = { to: string; title: string; detail: string; icon: IconName };

function ModeCard({ to, title, detail, icon }: Mode) {
  return (
    <Link to={to} className="flex min-h-[72px] items-center gap-3.5 rounded-2xl bg-surface p-3.5 shadow-card">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-surface2 text-ink">
        <Icon name={icon} size={20} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-base font-bold text-ink">{title}</span>
        <span className="block text-[13px] font-medium text-muted">{detail}</span>
      </span>
      <Icon name="chevron" size={16} className="shrink-0 text-muted" />
    </Link>
  );
}

export default function PlayScreen() {
  const { progress } = useGame();
  const dailyResult = progress.daily.history[dateKey()];
  const best = (mode: "timed" | "strikes") => progress.arcade[arcadeKey(mode, "flag")] ?? 0;
  const bestLabel = (mode: "timed" | "strikes", fallback: string) => (best(mode) ? `Best ${best(mode)}` : fallback);

  const modes: Mode[] = [
    {
      to: "/daily",
      title: "Daily challenge",
      detail: dailyResult ? `${dailyResult.score}/${dailyResult.total} today` : `${DAILY_QUESTION_COUNT} questions, not played`,
      icon: "today"
    },
    { to: "/arcade?mode=timed", title: "120s timed", detail: bestLabel("timed", "As many flags as you can"), icon: "bolt" },
    { to: "/arcade?mode=strikes", title: "Three strikes", detail: bestLabel("strikes", "Three misses end the round"), icon: "heart" },
    { to: "/trivia", title: "Trivia", detail: "Quick-fire facts", icon: "sparkle" },
    { to: "/map", title: "Map", detail: "Find countries on the map", icon: "pin" },
    { to: "/test-setup", title: "Custom test", detail: "Choose your challenge", icon: "target" },
    { to: "/decks", title: "Decks", detail: "Build practice sets", icon: "star" },
    { to: "/kids", title: "Kids Mode", detail: "Play with a kid", icon: "flag" }
  ];

  return (
    <main className="p-5">
      <h1 className="screen-title">Play</h1>
      <div className="mt-5 grid gap-2.5 md:grid-cols-2">
        {modes.map((mode) => (
          <ModeCard key={mode.to} {...mode} />
        ))}
      </div>
    </main>
  );
}
