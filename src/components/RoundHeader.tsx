import Icon from "./Icon";
import ProgressBar from "./ProgressBar";

// Past this many segments they turn into hairlines on a phone.
const MAX_SEGMENTS = 12;

export default function RoundHeader({
  exitLabel,
  onExit,
  index,
  total,
  value,
  progressLabel,
  status,
  urgent = false
}: {
  exitLabel: string;
  onExit: () => void;
  /** Zero-based question number; with `total` this draws one segment per question. */
  index?: number;
  total?: number;
  /** Percent for rounds that aren't counted in questions, like a timer. */
  value?: number;
  progressLabel?: string;
  status?: string;
  urgent?: boolean;
}) {
  const counted = index !== undefined && total !== undefined;
  const label = progressLabel ?? (counted ? `Question ${index + 1} of ${total}` : undefined);
  const percent = value ?? (counted && total ? (index / total) * 100 : undefined);

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-2.5 bg-paper">
      <button
        onClick={onExit}
        aria-label={exitLabel}
        className="-ml-2 grid h-11 w-11 shrink-0 place-items-center text-muted transition-colors hover:text-ink"
      >
        <Icon name="close" size={20} weight="bold" />
      </button>
      <div role={label ? "img" : undefined} aria-label={label} className="min-w-0 flex-1">
        {counted && total <= MAX_SEGMENTS ? (
          <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}>
            {Array.from({ length: total }, (_, segment) => (
              <span
                key={segment}
                className={`h-2 rounded ${segment < index ? "bg-bar" : segment === index ? "bg-ink" : "bg-track"}`}
              />
            ))}
          </div>
        ) : percent !== undefined ? (
          <ProgressBar value={percent} />
        ) : null}
      </div>
      {status && (
        <span className={`shrink-0 text-[15px] font-bold ${urgent ? "text-error" : "text-muted"}`}>{status}</span>
      )}
    </header>
  );
}
