import { describe, expect, it } from "vitest";
import { DEFAULT_THEME, resolveTheme, THEME_ORDER, THEMES, type PaletteChannels } from "../palettes";

function luminance(channels: string) {
  const [r, g, b] = channels.split(" ").map((value) => {
    const c = Number(value) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

const TEXT_PAIRS: [keyof PaletteChannels, keyof PaletteChannels][] = [
  ["ink", "paper"],
  ["ink", "surface"],
  ["ink", "surface2"],
  ["muted", "paper"],
  ["muted", "surface"],
  ["muted", "surface2"],
  ["primary", "paper"],
  ["primary", "surface"],
  ["onPrimary", "primary"],
  ["onAccent", "accent"],
  ["accentDeep", "paper"],
  ["accentDeep", "surface"],
  ["success", "paper"],
  ["success", "surface"],
  ["error", "paper"],
  ["error", "surface"],
  ["onPrimary", "success"],
  ["onPrimary", "error"]
];

describe("palettes", () => {
  it.each(THEME_ORDER)("keeps %s text at 4.5:1 or better", (key) => {
    const { channels } = THEMES[key];
    TEXT_PAIRS.forEach(([text, background]) => {
      expect(contrast(channels[text], channels[background]), `${text} on ${background}`).toBeGreaterThanOrEqual(4.5);
    });
  });

  it("opens saved palettes from before Day Atlas as Day", () => {
    ["ocean", "parchment", "topographic", "slate", "nonsense", null].forEach((stored) => {
      expect(resolveTheme(stored)).toBe(DEFAULT_THEME);
    });
    expect(DEFAULT_THEME).toBe("day");
    expect(resolveTheme("night")).toBe("night");
  });
});
