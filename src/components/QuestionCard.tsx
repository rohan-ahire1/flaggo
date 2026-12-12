import { useEffect } from "react";
import type { Question } from "@flaggo/core/utils/quiz";
import type { TriviaRound } from "@flaggo/core/utils/trivia";
import AnswerOption from "./AnswerOption";
import FlagImage from "./FlagImage";

function revealedState(disabled: boolean, selectedLabel: string | undefined, label: string, correct: boolean) {
  if (!disabled) return "idle" as const;
  if (correct) return "correct" as const;
  return selectedLabel === label ? "wrong" as const : "idle" as const;
}

export default function QuestionCard({
  question,
  disabled,
  selectedLabel,
  onAnswer
}: {
  question: Question;
  disabled: boolean;
  selectedLabel?: string;
  onAnswer: (wasCorrect: boolean, selectedLabel?: string) => void;
}) {
  useEffect(() => {
    const sources = new Set<string>([question.correctCountry.flagUrl]);
    if ("options" in question) {
      question.options.forEach((country) => sources.add(country.flagUrl));
    }
    if ("shownCountry" in question) {
      sources.add(question.shownCountry.flagUrl);
    }
    sources.forEach((src) => {
      const image = new Image();
      image.src = src;
    });
  }, [question]);

  useEffect(() => {
    if (disabled) return;
    function keydown(event: KeyboardEvent) {
      if (!/^[1-4]$/.test(event.key) || document.querySelector('[role="dialog"]')) return;
      const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>("section.animate-fade-in button:not([disabled])"));
      const target = buttons[Number(event.key) - 1];
      if (target) {
        event.preventDefault();
        target.click();
      }
    }
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, [disabled, question]);

  const Flag = ({ large = true }: { large?: boolean }) => (
    <FlagImage
      code={question.correctCountry.code}
      name={question.correctCountry.name}
      src={question.correctCountry.flagUrl}
      fit="natural"
      framed={false}
      className={large ? "mx-auto w-full" : "w-28"}
      imgClassName={`!rounded-xl shadow-flag ${large ? "max-h-[260px]" : "max-h-20"}`}
    />
  );

  if (question.type === "pick-flag") {
    return (
      <div className="flex flex-1 flex-col justify-center gap-6">
        <div>
          <h1 className="round-title">Pick the flag of {question.correctCountry.name}.</h1>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {question.options.map((country) => {
            const correctOption = disabled && country.code === question.correctCountry.code;
            const selectedWrongOption = disabled && country.name === selectedLabel && !correctOption;
            return (
              <button
                key={country.code}
                disabled={disabled}
                onClick={() => onAnswer(country.code === question.correctCountry.code, country.name)}
                className={`rounded-2xl bg-surface p-2.5 transition-all duration-150 active:scale-[0.99] ${
                  correctOption ? "ring-2 ring-success" : selectedWrongOption ? "ring-2 ring-error" : "shadow-card"
                }`}
              >
                <FlagImage code={country.code} name={country.name} src={country.flagUrl} framed={false} className="aspect-[4/3] w-full rounded-xl" />
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (question.type === "guess-capital") {
    return (
      <div className="flex flex-1 flex-col justify-center gap-6">
        <Flag />
        <div>
          <h1 className="round-title">What is the capital of {question.correctCountry.name}?</h1>
        </div>
        <div className="grid gap-2.5">
          {question.optionCapitals.map((capital, index) => (
            <AnswerOption number={index + 1} key={capital} label={capital} disabled={disabled} onClick={() => onAnswer(capital === question.correctCapital, capital)} />
          ))}
        </div>
      </div>
    );
  }

  if (question.type === "capital-to-country") {
    return (
      <div className="flex flex-1 flex-col justify-center gap-6">
        <div className="rounded-[28px] bg-surface p-6 text-center shadow-card">
          <p className="font-display text-4xl font-extrabold text-ink">{question.correctCountry.capital}</p>
        </div>
        <div>
          <h1 className="round-title">Which country has this capital?</h1>
        </div>
        <div className="grid gap-2.5">
          {question.options.map((country, index) => (
            <AnswerOption number={index + 1} key={country.code} country={country} disabled={disabled} onClick={() => onAnswer(country.code === question.correctCountry.code, country.name)} />
          ))}
        </div>
      </div>
    );
  }

  if (question.type === "flag-to-capital") {
    return (
      <div className="flex flex-1 flex-col justify-center gap-6">
        <Flag />
        <div>
          <h1 className="round-title">Which capital belongs to this country?</h1>
        </div>
        <div className="grid gap-2.5">
          {question.optionCapitals.map((capital, index) => (
            <AnswerOption number={index + 1} key={capital} label={capital} disabled={disabled} onClick={() => onAnswer(capital === question.correctCapital, capital)} />
          ))}
        </div>
      </div>
    );
  }

  if (question.type === "capital-true-false") {
    return (
      <div className="flex flex-1 flex-col justify-center gap-6">
        <Flag />
        <div>
          <h1 className="round-title">Is {question.shownCapital} the capital of {question.correctCountry.name}?</h1>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <AnswerOption number={1} label="Yes" disabled={disabled} state={revealedState(disabled, selectedLabel, "Yes", question.answer)} onClick={() => onAnswer(question.answer, "Yes")} />
          <AnswerOption number={2} label="No" disabled={disabled} state={revealedState(disabled, selectedLabel, "No", !question.answer)} onClick={() => onAnswer(!question.answer, "No")} />
        </div>
      </div>
    );
  }

  if (question.type === "guess-currency") {
    return (
      <div className="flex flex-1 flex-col justify-center gap-6">
        <Flag />
        <div>
          <h1 className="round-title">What currency does {question.correctCountry.name} use?</h1>
        </div>
        <div className="grid gap-2.5">
          {question.optionCurrencies.map((currency, index) => (
            <AnswerOption number={index + 1} key={currency} label={currency} disabled={disabled} onClick={() => onAnswer(currency === question.correctCurrency, currency)} />
          ))}
        </div>
      </div>
    );
  }

  if (question.type === "currency-to-country") {
    return (
      <div className="flex flex-1 flex-col justify-center gap-6">
        <div className="rounded-[28px] bg-surface p-6 text-center shadow-card">
          <p className="font-display text-4xl font-extrabold text-ink">{question.currencyClue}</p>
        </div>
        <div>
          <h1 className="round-title">Which country uses this currency?</h1>
        </div>
        <div className="grid gap-2.5">
          {question.options.map((country, index) => (
            <AnswerOption number={index + 1} key={country.code} country={country} disabled={disabled} onClick={() => onAnswer(country.code === question.correctCountry.code, country.name)} />
          ))}
        </div>
      </div>
    );
  }

  if (question.type === "guess-language") {
    return (
      <div className="flex flex-1 flex-col justify-center gap-6">
        <Flag />
        <div>
          <h1 className="round-title">Which official language is spoken in {question.correctCountry.name}?</h1>
        </div>
        <div className="grid gap-2.5">
          {question.optionLanguages.map((language, index) => (
            <AnswerOption number={index + 1} key={language} label={language} disabled={disabled} onClick={() => onAnswer(language === question.correctLanguage, language)} />
          ))}
        </div>
      </div>
    );
  }

  if (question.type === "language-to-country") {
    return (
      <div className="flex flex-1 flex-col justify-center gap-6">
        <div className="rounded-[28px] bg-surface p-6 text-center shadow-card">
          <p className="font-display text-4xl font-extrabold text-ink">{question.correctLanguage}</p>
        </div>
        <div>
          <h1 className="round-title">Which country has this official language?</h1>
        </div>
        <div className="grid gap-2.5">
          {question.options.map((country, index) => (
            <AnswerOption number={index + 1} key={country.code} country={country} disabled={disabled} onClick={() => onAnswer(country.code === question.correctCountry.code, country.name)} />
          ))}
        </div>
      </div>
    );
  }

  if (question.type === "pick-neighbor" || question.type === "not-neighbor") {
    return (
      <div className="flex flex-1 flex-col justify-center gap-6">
        <Flag />
        <div>
          <h1 className="round-title">
            {question.type === "pick-neighbor" ? `Which country borders ${question.correctCountry.name}?` : `Which country does not border ${question.correctCountry.name}?`}
          </h1>
        </div>
        <div className="grid gap-2.5">
          {question.options.map((country, index) => (
            <AnswerOption number={index + 1} key={country.code} country={country} disabled={disabled} onClick={() => onAnswer(country.code === question.correctNeighbor.code, country.name)} />
          ))}
        </div>
      </div>
    );
  }

  if (question.type === "true-false") {
    return (
      <div className="flex flex-1 flex-col justify-center gap-6">
        <Flag />
        <div>
          <h1 className="round-title">Is this the flag of {question.shownCountry.name}?</h1>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <AnswerOption number={1} label="Yes" disabled={disabled} state={revealedState(disabled, selectedLabel, "Yes", question.answer)} onClick={() => onAnswer(question.answer, "Yes")} />
          <AnswerOption number={2} label="No" disabled={disabled} state={revealedState(disabled, selectedLabel, "No", !question.answer)} onClick={() => onAnswer(!question.answer, "No")} />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col justify-center gap-6">
      <Flag />
      <div>
        <h1 className="round-title">{question.type === "memory-review" ? "Which country is shown?" : "Which country is this?"}</h1>
      </div>
      <div className="grid gap-2.5">
        {question.options.map((country, index) => (
          <AnswerOption number={index + 1} key={country.code} country={country} disabled={disabled} onClick={() => onAnswer(country.code === question.correctCountry.code, country.name)} />
        ))}
      </div>
    </div>
  );
}

function formatMetric(value: number, metric: "population" | "area") {
  return metric === "area" ? `${value.toLocaleString()} km2` : value.toLocaleString();
}

export function TriviaCard({
  round,
  disabled,
  selectedLabel,
  onAnswer
}: {
  round: TriviaRound;
  disabled: boolean;
  selectedLabel?: string;
  onAnswer: (wasCorrect: boolean, selectedLabel?: string) => void;
}) {
  useEffect(() => {
    if (disabled) return;
    function keydown(event: KeyboardEvent) {
      if (!/^[1-4]$/.test(event.key) || document.querySelector('[role="dialog"]')) return;
      const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>("section.animate-fade-in button:not([disabled])"));
      const target = buttons[Number(event.key) - 1];
      if (target) {
        event.preventDefault();
        target.click();
      }
    }
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, [disabled, round]);

  if (round.mode === "higher-lower") {
    return (
      <div className="flex flex-1 flex-col justify-center gap-6">
        <div>
          <h1 className="round-title">Which country has the larger {round.metric}?</h1>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {round.countries.map((country) => (
            <button
              key={country.code}
              disabled={disabled}
              onClick={() => onAnswer(country.code === round.correctCountry.code, country.name)}
              className="rounded-2xl bg-surface p-3 text-left shadow-card transition active:scale-[0.99]"
            >
              <FlagImage code={country.code} name={country.name} src={country.flagUrl} framed={false} className="aspect-[4/3] w-full rounded-xl" />
              <p className="mt-3 font-display text-xl font-extrabold">{country.name}</p>
              {disabled && <p className="text-sm font-bold text-muted">{formatMetric(country[round.metric] ?? 0, round.metric)}</p>}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (round.mode === "odd-one-out") {
    return (
      <div className="flex flex-1 flex-col justify-center gap-6">
        <div>
          <h1 className="round-title">Which country does not fit the set?</h1>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {round.countries.map((country) => (
            <button
              key={country.code}
              disabled={disabled}
              onClick={() => onAnswer(country.code === round.correctCountry.code, country.name)}
              className="rounded-2xl bg-surface p-3 text-left shadow-card transition active:scale-[0.99]"
            >
              <FlagImage code={country.code} name={country.name} src={country.flagUrl} framed={false} className="aspect-[4/3] w-full rounded-xl" />
              <p className="mt-2 font-display font-extrabold">{country.name}</p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col justify-center gap-6">
      <div className="rounded-[28px] bg-surface p-6 text-center shadow-card">
        <p className="font-display text-2xl font-extrabold text-ink">{round.statement}</p>
      </div>
      <div>
        <h1 className="round-title">Is this statement correct?</h1>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <AnswerOption number={1} label="True" disabled={disabled} state={revealedState(disabled, selectedLabel, "True", round.answer)} onClick={() => onAnswer(round.answer, "True")} />
        <AnswerOption number={2} label="False" disabled={disabled} state={revealedState(disabled, selectedLabel, "False", !round.answer)} onClick={() => onAnswer(!round.answer, "False")} />
      </div>
    </div>
  );
}
