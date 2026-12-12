import type { Topic } from "./topic";

export type ArcadeMode = "timed" | "strikes" | "sudden" | "hard";

export const ARCADE_MODES: ArcadeMode[] = ["timed", "strikes", "sudden", "hard"];

export const arcadeKey = (mode: ArcadeMode, topic: Topic) => `${mode}-${topic}`;
