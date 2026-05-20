import { Download } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button, Panel } from "../components/ui";
import { useCycles, useTeamScores } from "../hooks/usePortalData";
import { downloadUrl } from "../lib/api";

export function ReportsPage() {
  const cycles = useCycles();
  const cycle = cycles.data?.[0];
  const scores = useTeamScores(cycle?.id);
  const data = (scores.data ?? []).map((row) => ({
    name: row.employeeName,
    goal: row.title,
    score: row.score ?? 0,
    weightage: row.weightage
  }));

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold text-ink">Reports</h1>
          <p className="text-sm text-muted">Weighted progress and export-ready team scores.</p>
        </div>
        <a href={downloadUrl(`/reports/team-scores.csv${cycle ? `?cycleId=${cycle.id}` : ""}`)}>
          <Button><Download size={16} /> CSV</Button>
        </a>
      </div>
      <Panel>
        <div className="h-[360px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid stroke="#d9dee8" vertical={false} />
              <XAxis dataKey="goal" tick={{ fontSize: 12 }} interval={0} height={80} />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Bar dataKey="score" fill="#1f9f89" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Panel>
      <Panel>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-line text-xs uppercase text-muted">
              <tr><th className="py-2">Employee</th><th>Goal</th><th>Weight</th><th>Target</th><th>Actual</th><th>Score</th></tr>
            </thead>
            <tbody>
              {(scores.data ?? []).map((row) => (
                <tr className="border-b border-line" key={row.goalId}>
                  <td className="py-2 font-semibold text-ink">{row.employeeName}</td>
                  <td>{row.title}</td>
                  <td>{row.weightage}%</td>
                  <td>{row.targetValue}</td>
                  <td>{row.actualValue ?? "-"}</td>
                  <td>{row.score ?? "-"}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
