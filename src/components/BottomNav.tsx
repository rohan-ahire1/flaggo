import { Link, useLocation } from "react-router-dom";
import { APP_TABS, matchesPath } from "../navigation/appNavigation";
import Icon from "./Icon";

export function isTabPath(pathname: string, paths: string[]) {
  return paths.some((path) => matchesPath(pathname, path));
}

export default function BottomNav() {
  const { pathname } = useLocation();
  return (
    <nav aria-label="Main" className="safe-bottom z-30 grid shrink-0 grid-cols-5 border-t border-line bg-paper px-2 lg:hidden">
      {APP_TABS.map((tab) => {
        const isActive = isTabPath(pathname, tab.paths);
        return (
          <Link
            key={tab.to}
            to={tab.to}
            replace
            aria-current={isActive ? "page" : undefined}
            className={`flex min-h-[66px] flex-col items-center justify-center gap-[3px] text-xs font-semibold transition-colors ${
              isActive ? "text-accentDeep" : "text-muted"
            }`}
          >
            <Icon name={tab.icon} size={21} weight={isActive ? "fill" : "regular"} />
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
