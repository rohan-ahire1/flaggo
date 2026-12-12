import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import MasteredMoment from "../components/MasteredMoment";
import type { AppProgress } from "@flaggo/core/types/progress";
import type { Topic } from "@flaggo/core/types/topic";
import { isNewlyMastered } from "@flaggo/core/utils/atlas";
import { useGame } from "./GameProvider";

type Queued = { code: string; xp: number };

type MasteredContextValue = {
  /** Call after each answer: queues the moment if this answer mastered the flag. */
  note: (before: AppProgress, after: AppProgress, code: string, topic: Topic, xp: number) => void;
  /** Shows anything queued, one at a time, then runs `next`. */
  release: (next: () => void) => void;
};

const MasteredContext = createContext<MasteredContextValue | null>(null);

export function MasteredProvider({ children }: { children: ReactNode }) {
  const { countries } = useGame();
  const queue = useRef<Queued[]>([]);
  const [current, setCurrent] = useState<(Queued & { next: () => void }) | null>(null);

  const note = useCallback<MasteredContextValue["note"]>((before, after, code, topic, xp) => {
    if (isNewlyMastered(before, after, code, topic)) queue.current.push({ code, xp });
  }, []);

  const release = useCallback((next: () => void) => {
    const queued = queue.current.shift();
    if (queued) setCurrent({ ...queued, next });
    else {
      setCurrent(null);
      next();
    }
  }, []);

  const value = useMemo(() => ({ note, release }), [note, release]);
  const country = current ? countries.find((item) => item.code === current.code) : undefined;

  return (
    <MasteredContext.Provider value={value}>
      {children}
      {current && country && <MasteredMoment key={current.code} country={country} xp={current.xp} onNext={() => release(current.next)} />}
    </MasteredContext.Provider>
  );
}

export function useMastered() {
  const value = useContext(MasteredContext);
  if (!value) throw new Error("useMastered must be used inside MasteredProvider");
  return value;
}
