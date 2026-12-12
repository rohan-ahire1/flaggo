import { PROGRESSIVE_STAGE_LABELS } from "@flaggo/core/utils/progressivePractice";
import type { AtlasSummary } from "@flaggo/core/utils/atlas";

export default function AtlasStages({ tiers }: { tiers: AtlasSummary["tiers"] }) {
  return (
    <ul className="grid gap-3">
      {tiers.map((tier) => (
        <li key={tier.stage} className="grid grid-cols-[minmax(0,150px)_1fr_56px] items-center gap-3">
          <span className="truncate font-semibold text-ink">{PROGRESSIVE_STAGE_LABELS[tier.stage]}</span>
          <span
            role="img"
            aria-label={`${tier.mastered} of ${tier.total} flags painted`}
            className="h-2 overflow-hidden rounded bg-track"
          >
            <span className="block h-full rounded bg-bar" style={{ width: `${(tier.mastered / Math.max(tier.total, 1)) * 100}%` }} />
          </span>
          <span className="text-right text-sm font-bold text-muted" aria-hidden>{tier.mastered}/{tier.total}</span>
        </li>
      ))}
    </ul>
  );
}
