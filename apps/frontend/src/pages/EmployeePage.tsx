import { FormEvent, useMemo, useState } from "react";
import { Save, Send, TrendingUp } from "lucide-react";
import { GoalCard } from "../components/GoalCard";
import { WeightageBar } from "../components/WeightageBar";
import { Button, Input, Panel, Select, Textarea } from "../components/ui";
import { useCheckIn, useCycles, useMyGoals, useSaveDraftGoals, useSubmitGoals } from "../hooks/usePortalData";

const blankGoals = [
  { thrustArea: "Customer Impact", title: "Launch customer impact dashboard", description: "", weightage: 40, uomType: "MIN", targetValue: 100 },
  { thrustArea: "Operational Excellence", title: "Reduce reporting cycle time", description: "", weightage: 30, uomType: "MAX", targetValue: 2 },
  { thrustArea: "Compliance", title: "Complete AI governance training", description: "", weightage: 30, uomType: "ZERO", targetValue: 0 }
];

export function EmployeePage() {
  const cycles = useCycles();
  const activeCycle = cycles.data?.[0];
  const goals = useMyGoals(activeCycle?.id);
  const saveDraft = useSaveDraftGoals();
  const submitGoals = useSubmitGoals();
  const checkIn = useCheckIn();
  const [draftGoals, setDraftGoals] = useState(blankGoals);
  const total = useMemo(() => draftGoals.reduce((sum, goal) => sum + Number(goal.weightage || 0), 0), [draftGoals]);

  function save(event: FormEvent) {
    event.preventDefault();
    if (!activeCycle) return;
    saveDraft.mutate({ cycleId: activeCycle.id, goals: draftGoals });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold text-ink">My Goals</h1>
          <p className="text-sm text-muted">{activeCycle?.name ?? "No active cycle"} goal sheet and quarterly check-ins.</p>
        </div>
        <Button disabled={!activeCycle || submitGoals.isPending} onClick={() => activeCycle && submitGoals.mutate(activeCycle.id)}>
          <Send size={16} /> Submit
        </Button>
      </div>

      <Panel>
        <form onSubmit={save} className="space-y-4">
          <WeightageBar total={total} />
          <div className="grid gap-3">
            {draftGoals.map((goal, index) => (
              <div className="grid gap-3 rounded-md border border-line p-3 lg:grid-cols-[0.8fr_1.2fr_0.8fr_110px_110px]" key={index}>
                <Input value={goal.thrustArea} onChange={(event) => updateGoal(index, "thrustArea", event.target.value)} placeholder="Thrust Area" />
                <Input value={goal.title} onChange={(event) => updateGoal(index, "title", event.target.value)} />
                <Textarea value={goal.description} onChange={(event) => updateGoal(index, "description", event.target.value)} placeholder="Description" />
                <Input type="number" min={10} value={goal.weightage} onChange={(event) => updateGoal(index, "weightage", Number(event.target.value))} />
                <Select value={goal.uomType} onChange={(event) => updateGoal(index, "uomType", event.target.value)}>
                  <option value="MIN">Min</option>
                  <option value="MAX">Max</option>
                  <option value="TIMELINE">Timeline</option>
                  <option value="ZERO">Zero</option>
                </Select>
              </div>
            ))}
          </div>
          <Button disabled={!activeCycle || total !== 100 || saveDraft.isPending}>
            <Save size={16} /> Save draft
          </Button>
        </form>
      </Panel>

      <div className="grid gap-4 xl:grid-cols-2">
        {goals.data?.map((goal) => (
          <div key={goal.id} className="space-y-3">
            <GoalCard goal={goal} />
            <Panel className="p-3">
              <form
                className="flex flex-col gap-2 sm:flex-row"
                onSubmit={(event) => {
                  event.preventDefault();
                  const form = new FormData(event.currentTarget);
                  checkIn.mutate({
                    goalId: goal.id,
                    actualValue: Number(form.get("actualValue")),
                    status: String(form.get("status")),
                    comment: String(form.get("comment") ?? "")
                  });
                  event.currentTarget.reset();
                }}
              >
                <Input name="actualValue" type="number" min={0} step="0.01" placeholder="Actual" />
                <Select name="status" defaultValue="ON_TRACK">
                  <option value="NOT_STARTED">Not Started</option>
                  <option value="ON_TRACK">On Track</option>
                  <option value="COMPLETED">Completed</option>
                </Select>
                <Input name="comment" placeholder="Check-in note" />
                <Button><TrendingUp size={16} /> Check in</Button>
              </form>
            </Panel>
          </div>
        ))}
      </div>
    </div>
  );

  function updateGoal(index: number, key: keyof (typeof draftGoals)[number], value: string | number) {
    setDraftGoals((items) => items.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item));
  }
}
