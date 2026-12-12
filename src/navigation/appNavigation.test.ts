import { describe, expect, it } from "vitest";
import { APP_TABS, hasAppChrome, tabForPath } from "./appNavigation";

describe("app navigation hierarchy", () => {
  it.each([
    ["/", "home"],
    ["/play", "play"],
    ["/test-setup", "play"],
    ["/map", "play"],
    ["/decks", "play"],
    ["/learn", "learn"],
    ["/atlas", "atlas"],
    ["/library", "atlas"],
    ["/map/explore", "atlas"],
    ["/you", "you"],
    ["/stats", "you"]
  ])("assigns %s to the %s tab", (pathname, tab) => {
    expect(tabForPath(pathname)?.id).toBe(tab);
  });

  it.each([
    "/welcome",
    "/review/play",
    "/review/flashcards",
    "/test",
    "/map/play",
    "/daily",
    "/arcade",
    "/trivia",
    "/kids",
    "/kids/region/Europe"
  ])("keeps immersive route %s free of app chrome", (pathname) => {
    expect(hasAppChrome(pathname)).toBe(false);
    expect(tabForPath(pathname)).toBeNull();
  });

  it("shows app chrome on every tab-owned screen", () => {
    for (const tab of APP_TABS) {
      for (const pathname of tab.paths) {
        expect(hasAppChrome(pathname)).toBe(true);
      }
    }
  });

  it("has one canonical destination per tab", () => {
    expect(APP_TABS.map((tab) => tab.to)).toEqual(["/", "/play", "/learn", "/atlas", "/you"]);
    expect(new Set(APP_TABS.map((tab) => tab.to)).size).toBe(APP_TABS.length);
  });
});
