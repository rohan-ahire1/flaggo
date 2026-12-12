import type { Country } from "@flaggo/core/types/country";
import FlagImage from "./FlagImage";

export default function AnswerOption({
  country,
  label,
  number,
  showFlag,
  disabled,
  state = "idle",
  onClick
}: {
  country?: Country;
  label?: string;
  /** Shown as a chip; matches the 1 to 4 keyboard shortcuts. */
  number?: number;
  showFlag?: boolean;
  disabled?: boolean;
  state?: "idle" | "correct" | "wrong";
  onClick: () => void;
}) {
  const stateClass =
    state === "correct"
      ? "text-success ring-2 ring-success"
      : state === "wrong"
        ? "text-error ring-2 ring-error"
        : "text-ink shadow-card";

  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className={`flex min-h-[66px] w-full items-center gap-3.5 rounded-2xl bg-surface px-4 py-2 text-left text-[19px] font-semibold transition-all duration-150 active:scale-[0.99] ${stateClass}`}
    >
      {number !== undefined && (
        <span aria-hidden className="grid h-[30px] w-[30px] shrink-0 place-items-center rounded-[9px] bg-surface2 text-sm font-bold text-muted">
          {number}
        </span>
      )}
      {showFlag && country ? (
        <span className="flex items-center gap-3">
          <FlagImage code={country.code} name={country.name} src={country.flagUrl} className="h-12 w-16 shrink-0 rounded-xl p-1" />
          <span>{country.name}</span>
        </span>
      ) : (
        <span>{label ?? country?.name}</span>
      )}
    </button>
  );
}
