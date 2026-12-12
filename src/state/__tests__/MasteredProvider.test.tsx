import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { defaultProgress, type AppProgress } from "@flaggo/core/types/progress";
import { MasteredProvider, useMastered } from "../MasteredProvider";

const countries = [
  { code: "FR", name: "France", capital: "Paris", flagUrl: "fr.svg" },
  { code: "ID", name: "Indonesia", capital: "Jakarta", flagUrl: "id.svg" },
  { code: "MC", name: "Monaco", capital: "Monaco", flagUrl: "mc.svg" }
];

vi.mock("../GameProvider", () => ({ useGame: () => ({ countries, progress: defaultProgress }) }));
vi.mock("../../components/AtlasGlobe", () => ({ default: () => null }));

const review = (box: number, correctCount: number) => ({ box, correctCount, wrongCount: 0, lastSeenAt: "", nextReviewAt: "" });

function withFlag(code: string, box: number): AppProgress {
  return { ...defaultProgress, review: { [`${code}:flag`]: review(box, 5) } } as AppProgress;
}

function Round({ next }: { next: () => void }) {
  const mastered = useMastered();
  return (
    <>
      <button
        onClick={() => {
          mastered.note(withFlag("ID", 4), withFlag("ID", 5), "ID", "flag", 10);
          mastered.note(withFlag("FR", 4), withFlag("FR", 5), "FR", "flag", 10);
          mastered.note(withFlag("MC", 4), withFlag("MC", 5), "MC", "capital", 10);
        }}
      >
        answer
      </button>
      <button onClick={() => mastered.release(next)}>continue</button>
    </>
  );
}

describe("MasteredProvider", () => {
  it("runs next straight away when nothing was mastered", () => {
    const next = vi.fn();
    render(<MasteredProvider><Round next={next} /></MasteredProvider>);
    fireEvent.click(screen.getByText("continue"));
    expect(next).toHaveBeenCalledOnce();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("shows each newly mastered flag in turn, then runs next", async () => {
    const next = vi.fn();
    render(<MasteredProvider><Round next={next} /></MasteredProvider>);
    fireEvent.click(screen.getByText("answer"));
    fireEvent.click(screen.getByText("continue"));

    expect(await screen.findByRole("heading", { name: "Indonesia" })).toBeTruthy();
    expect(screen.getByText(/Monaco/)).toBeTruthy();
    expect(screen.getByText("+10 XP")).toBeTruthy();
    expect(next).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Next flag" }));
    expect(await screen.findByRole("heading", { name: "France" })).toBeTruthy();
    expect(next).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Next flag" }));
    expect(next).toHaveBeenCalledOnce();
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
