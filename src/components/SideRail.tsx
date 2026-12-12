import { Link, useLocation } from "react-router-dom";
import { APP_TABS, matchesPath } from "../navigation/appNavigation";
import Icon from "./Icon";

export default function SideRail() {
  const { pathname } = useLocation();
  return (
    <aside className="hidden w-[232px] shrink-0 flex-col gap-1 border-r border-line px-4 py-6 lg:flex">
      <p className="mb-6 px-3 font-display text-[30px] font-extrabold tracking-[-0.03em] text-ink">flaggo</p>
      <nav aria-label="Main" className="flex flex-col gap-1">
        {APP_TABS.map((tab) => {
          const isActive = tab.paths.some((path) => matchesPath(pathname, path));
          return (
            <Link
              key={tab.to}
              to={tab.to}
              replace
              aria-current={isActive ? "page" : undefined}
              className={`flex min-h-[46px] items-center gap-3 rounded-xl px-3 font-semibold transition-colors ${
                isActive ? "bg-surface2 text-accentDeep" : "text-muted hover:text-ink"
              }`}
            >
              <Icon name={tab.icon} size={19} weight={isActive ? "fill" : "regular"} />
              {tab.label}
            </Link>
          );
        })}
      </nav>
      <Link
        to="/kids"
        className="mt-3 flex min-h-[46px] items-center gap-3 rounded-xl border border-line px-3 font-semibold text-ink transition-colors hover:bg-surface2"
      >
        <Icon name="sparkle" size={19} />
        Kids Mode
      </Link>
    </aside>
  );
}
