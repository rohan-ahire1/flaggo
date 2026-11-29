import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { countries } from "@flaggo/core/data/countries";
import type { Question } from "@flaggo/core/utils/quiz";
import QuestionCard from "../QuestionCard";

const france = countries.find((country) => country.code === "FR")!;
const options = [france, ...countries.filter((country) => country.code !== "FR").slice(0, 3)];

function renderCard(question: Question, disabled: boolean) {
  return render(<QuestionCard question={question} disabled={disabled} onAnswer={vi.fn()} />);
}

describe("QuestionCard flag answer leaks", () => {
  const guessCountry: Question = { id: "q1", type: "guess-country", correctCountry: france, options };

  it("does not expose the country name or code on an unanswered prompt flag", () => {
    renderCard(guessCountry, false);

    const promptImage = screen.getByAltText("Flag to identify");
    for (const image of screen.queryAllByRole("img")) {
      expect(image.getAttribute("alt")).not.toMatch(/France/);
    }

    fireEvent.error(promptImage);
    expect(screen.getByText("Flag unavailable")).toBeInTheDocument();
    expect(screen.queryByText("FR")).not.toBeInTheDocument();
  });

  it("shows the real country name again once answered", () => {
    renderCard(guessCountry, true);
    expect(screen.getByAltText("France")).toBeInTheDocument();
  });

  it("uses neutral option alts on an unanswered pick-flag question", () => {
    renderCard({ id: "q2", type: "pick-flag", correctCountry: france, options }, false);

    const alts = screen.getAllByRole("img").map((image) => image.getAttribute("alt"));
    expect(alts).toEqual(["Option 1", "Option 2", "Option 3", "Option 4"]);
  });

  it("shows country names on pick-flag options once answered", () => {
    renderCard({ id: "q2", type: "pick-flag", correctCountry: france, options }, true);

    const alts = screen.getAllByRole("img").map((image) => image.getAttribute("alt"));
    expect(alts).toEqual(options.map((country) => country.name));
  });
});
