// Flaggo theme palettes (Day Atlas and Night Atlas).
// Stored as "R G B" channel strings so Tailwind's `rgb(var(--x) / <alpha-value>)`
// tokens keep working with opacity utilities (e.g. bg-primary/10).

export type ThemeKey = "day" | "night";

export type PaletteChannels = {
  paper: string;
  surface: string;
  surface2: string;
  line: string;
  ink: string;
  muted: string;
  primary: string;
  primaryDark: string;
  /** Text and icons on `primary`, `success` and `error` fills. */
  onPrimary: string;
  accent: string;
  /** Text and icons on `accent` fills. */
  onAccent: string;
  /** Darker accent that meets 4.5:1 contrast on `paper` — use for accent-colored text. */
  accentDeep: string;
  /** Empty part of a progress bar. */
  track: string;
  /** Filled part of a progress bar. */
  bar: string;
  success: string;
  error: string;
  map: string;
};

/** Canvas colors for the painted globe, which can't read Tailwind tokens. */
export type GlobeColors = {
  sea: string;
  seaLine: string;
  land: string;
  border: string;
  hatch: string;
  rim: string;
  paint: string;
  focus: string;
};

export type ThemeMeta = {
  key: ThemeKey;
  label: string;
  desc: string;
  channels: PaletteChannels;
  globe: GlobeColors;
};

// Each value is an "R G B" triplet (sRGB channels).
export const THEMES: Record<ThemeKey, ThemeMeta> = {
  day: {
    key: "day",
    label: "Day Atlas",
    desc: "Warm paper · ink navy · gold",
    channels: {
      paper: "251 247 238",
      surface: "255 255 255",
      surface2: "243 236 221",
      line: "232 223 204",
      ink: "18 41 61",
      muted: "83 96 107",
      primary: "18 41 61",
      primaryDark: "10 22 34",
      onPrimary: "255 255 255",
      accent: "255 201 60",
      onAccent: "18 41 61",
      accentDeep: "138 90 0",
      track: "234 223 201",
      bar: "242 169 0",
      success: "42 112 74",
      error: "176 60 50",
      map: "207 229 239"
    },
    globe: {
      sea: "#CFE5EF",
      seaLine: "#BCD8E4",
      land: "#F4ECDC",
      border: "#B8A98E",
      hatch: "#F2A900",
      rim: "#A9C8D8",
      paint: "#F2A900",
      focus: "#12293D"
    }
  },
  night: {
    key: "night",
    label: "Night Atlas",
    desc: "Deep navy · gold · easy on the eyes",
    channels: {
      paper: "10 22 34",
      surface: "19 41 61",
      surface2: "29 58 82",
      line: "29 58 82",
      ink: "242 246 249",
      muted: "180 198 212",
      primary: "255 201 60",
      primaryDark: "255 221 133",
      onPrimary: "10 22 34",
      accent: "255 201 60",
      onAccent: "18 41 61",
      accentDeep: "255 201 60",
      track: "29 58 82",
      bar: "255 201 60",
      success: "111 207 151",
      error: "255 145 133",
      map: "14 35 51"
    },
    globe: {
      sea: "#0E2333",
      seaLine: "#1B3A52",
      land: "#27465F",
      border: "#0A1622",
      hatch: "#FFC93C",
      rim: "#2F5570",
      paint: "#FFC93C",
      focus: "#FFC93C"
    }
  }
};

export const THEME_ORDER: ThemeKey[] = ["day", "night"];
export const DEFAULT_THEME: ThemeKey = "day";

const VAR_NAMES: Record<keyof PaletteChannels, string> = {
  paper: "--paper",
  surface: "--surface",
  surface2: "--surface-2",
  line: "--line",
  ink: "--ink",
  muted: "--muted",
  primary: "--primary",
  primaryDark: "--primary-dark",
  onPrimary: "--on-primary",
  accent: "--accent",
  onAccent: "--on-accent",
  accentDeep: "--accent-deep",
  track: "--track",
  bar: "--bar",
  success: "--success",
  error: "--error",
  map: "--map"
};

/** The four palettes before Day Atlas were all light, so a saved one opens as Day. */
export function resolveTheme(stored: string | null | undefined): ThemeKey {
  return stored && stored in THEMES ? (stored as ThemeKey) : DEFAULT_THEME;
}

/** Apply a palette's channels to the given element's CSS variables. */
export function applyTheme(el: HTMLElement, key: ThemeKey): void {
  const theme = THEMES[key] ?? THEMES[DEFAULT_THEME];
  for (const k of Object.keys(theme.channels) as (keyof PaletteChannels)[]) {
    el.style.setProperty(VAR_NAMES[k], theme.channels[k]);
  }
  el.style.setProperty("color-scheme", key === "night" ? "dark" : "light");
  el.dataset.theme = theme.key;
}

/** `rgb(R G B)` string for a single token — handy for meta theme-color, canvas, etc. */
export function themeColor(key: ThemeKey, token: keyof PaletteChannels): string {
  const theme = THEMES[key] ?? THEMES[DEFAULT_THEME];
  return `rgb(${theme.channels[token]})`;
}
