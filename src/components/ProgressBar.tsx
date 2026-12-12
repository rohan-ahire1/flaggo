type Props = { value: number };

export default function ProgressBar({ value }: Props) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className="h-2 overflow-hidden rounded bg-track">
      <div className="h-full rounded bg-bar transition-all duration-500 ease-out" style={{ width: `${pct}%` }} />
    </div>
  );
}
