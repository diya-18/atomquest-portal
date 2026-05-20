import { clsx } from "clsx";

export function WeightageBar({ total }: { total: number }) {
  const complete = total === 100;
  const width = Math.min(100, Math.max(0, total));

  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="font-semibold text-ink">Weightage</span>
        <span className={clsx("font-semibold", complete ? "text-mint" : "text-rose")}>
          {total} / 100
        </span>
      </div>
      <div className="h-3 overflow-hidden rounded bg-oat">
        <div
          className={clsx("h-full transition-all", complete ? "bg-mint" : "bg-rose")}
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
}
