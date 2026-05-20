import { BarChart3 } from "lucide-react";
import type { GoalRow } from "../hooks/usePortalData";
import { calculateScore } from "../lib/scoreCalc";
import { Badge, Panel } from "./ui";

export function GoalCard({ goal }: { goal: GoalRow }) {
  const actual = goal.actualValue ?? null;
  const score = calculateScore(goal.uomType, Number(goal.targetValue), actual);

  return (
    <Panel className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-ink">{goal.title}</h3>
          <p className="mt-1 text-xs font-semibold uppercase text-rose">{goal.thrustArea}</p>
          <p className="mt-1 text-sm text-muted">{goal.description}</p>
        </div>
        <Badge tone={goal.status === "LOCKED" ? "good" : "neutral"}>{goal.status}</Badge>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 text-sm md:grid-cols-5">
        <Metric label="Weight" value={`${goal.weightage}%`} />
        <Metric label="Target" value={Number(goal.targetValue).toString()} />
        <Metric label="Actual" value={actual === null ? "-" : actual.toString()} />
        <Metric label="Score" value={score === null ? "-" : `${score}%`} icon={<BarChart3 size={16} />} />
        <Metric label="Progress" value={goal.progressStatus.replace("_", " ")} />
      </div>
    </Panel>
  );
}

function Metric({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return (
    <div className="min-w-0 rounded-md bg-[#f7f9fc] p-3">
      <div className="flex items-center gap-1 text-xs text-muted">{icon}{label}</div>
      <div className="mt-1 truncate text-sm font-semibold text-ink">{value}</div>
    </div>
  );
}
