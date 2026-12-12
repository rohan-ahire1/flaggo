import type { IconName } from "../components/Icon";

export type AppTab = {
  id: "home" | "play" | "learn" | "atlas" | "you";
  to: string;
  label: string;
  icon: IconName;
  paths: string[];
};

// A bottom tab owns every non-immersive screen listed here. Tab switches use
// history replacement, so browser Back never cycles through previously tapped
// tabs like a stack of modal screens.
export const APP_TABS: AppTab[] = [
  { id: "home", to: "/", label: "Home", icon: "home", paths: ["/"] },
  { id: "play", to: "/play", label: "Play", icon: "play", paths: ["/play", "/test-setup", "/map", "/decks"] },
  { id: "learn", to: "/learn", label: "Learn", icon: "book", paths: ["/learn"] },
  { id: "atlas", to: "/atlas", label: "Atlas", icon: "globe", paths: ["/atlas", "/library", "/map/explore"] },
  { id: "you", to: "/you", label: "You", icon: "user", paths: ["/you", "/stats"] }
];

const IMMERSIVE_PATHS = [
  "/welcome",
  "/review/flashcards",
  "/review/play",
  "/test",
  "/map/play",
  "/daily",
  "/arcade",
  "/trivia",
  "/kids"
];

export function matchesPath(pathname: string, pattern: string) {
  if (!pattern.endsWith("/*")) return pathname === pattern;
  const base = pattern.slice(0, -2);
  return pathname === base || pathname.startsWith(`${base}/`);
}

export function tabForPath(pathname: string) {
  return APP_TABS.find((tab) => tab.paths.some((path) => matchesPath(pathname, path))) ?? null;
}

export function hasAppChrome(pathname: string) {
  return !IMMERSIVE_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}
