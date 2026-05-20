import { Check, X } from "lucide-react";
import { Badge, Button, Panel } from "../components/ui";
import { GoalRow, useApprovalQueue, useApproveGoals, useRejectGoals, useTeamGoals, useUpdateGoal } from "../hooks/usePortalData";

export function ManagerPage() {
  const queue = useApprovalQueue();
  const teamGoals = useTeamGoals();
  const approve = useApproveGoals();
  const reject = useRejectGoals();
  const updateGoal = useUpdateGoal();

  const grouped = groupByEmployee(queue.data ?? []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-ink">Manager Queue</h1>
        <p className="text-sm text-muted">Review submitted goal sheets and monitor team progress.</p>
      </div>
      <div className="grid gap-4 xl:grid-cols-[1fr_0.9fr]">
        <Panel>
          <h2 className="font-bold text-ink">Approval queue</h2>
          <div className="mt-4 space-y-3">
            {grouped.map((sheet) => (
              <div className="rounded-md border border-line p-3" key={`${sheet.employeeId}:${sheet.cycleId}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-semibold text-ink">{sheet.employeeName}</div>
                    <div className="text-sm text-muted">{sheet.cycleName} · {sheet.goals.length} goals</div>
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={() => approve.mutate({ employeeId: sheet.employeeId, cycleId: sheet.cycleId })}><Check size={16} /> Approve</Button>
                    <Button variant="secondary" onClick={() => reject.mutate({ employeeId: sheet.employeeId, cycleId: sheet.cycleId, note: "Needs refinement" })}><X size={16} /> Reject</Button>
                  </div>
                </div>
                <div className="mt-3 grid gap-2">
                  {sheet.goals.map((goal) => (
                    <form
                      className="grid gap-2 rounded bg-[#f7f9fc] px-3 py-2 text-sm md:grid-cols-[1fr_90px_90px_auto]"
                      key={goal.id}
                      onSubmit={(event) => {
                        event.preventDefault();
                        const form = new FormData(event.currentTarget);
                        updateGoal.mutate({
                          id: goal.id,
                          weightage: Number(form.get("weightage")),
                          targetValue: Number(form.get("targetValue"))
                        });
                      }}
                    >
                      <span className="font-medium text-ink">{goal.title}</span>
                      <input className="rounded border border-line px-2 py-1" name="weightage" type="number" defaultValue={goal.weightage} min={10} max={100} />
                      <input className="rounded border border-line px-2 py-1" name="targetValue" type="number" defaultValue={Number(goal.targetValue)} min={0} step="0.01" />
                      <Button variant="secondary">Update</Button>
                    </form>
                  ))}
                </div>
              </div>
            ))}
            {grouped.length === 0 && <p className="text-sm text-muted">No goal sheets waiting right now.</p>}
          </div>
        </Panel>
        <Panel>
          <h2 className="font-bold text-ink">Team snapshot</h2>
          <div className="mt-4 space-y-2">
            {(teamGoals.data ?? []).slice(0, 8).map((goal) => (
              <div className="flex items-center justify-between gap-3 rounded-md border border-line px-3 py-2" key={goal.id}>
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-ink">{goal.title}</div>
                  <div className="text-xs text-muted">{goal.owner?.name}</div>
                </div>
                <Badge>{goal.status}</Badge>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}

function groupByEmployee(goals: GoalRow[]) {
  const map = new Map<string, { employeeId: string; employeeName: string; cycleId: string; cycleName: string; goals: GoalRow[] }>();
  for (const goal of goals) {
    const key = `${goal.ownerId}:${goal.cycleId}`;
    if (!map.has(key)) {
      map.set(key, {
        employeeId: goal.ownerId,
        employeeName: goal.owner?.name ?? "Employee",
        cycleId: goal.cycleId,
        cycleName: goal.cycle?.name ?? "Cycle",
        goals: []
      });
    }
    map.get(key)!.goals.push(goal);
  }
  return Array.from(map.values());
}
