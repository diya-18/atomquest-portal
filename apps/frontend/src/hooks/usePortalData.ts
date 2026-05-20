import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Goal } from "@atomquest/shared";
import { api } from "../lib/api";

export interface Cycle {
  id: string;
  name: string;
  year: number;
  quarter: number;
  status: "DRAFT" | "OPEN" | "CLOSED" | "ARCHIVED";
  goalSubmissionOpen: string;
  goalSubmissionDue: string;
  checkInOpen: string;
  checkInClose: string;
}

export interface GoalRow extends Goal {
  owner?: { id: string; name: string; email: string; managerId?: string | null };
  cycle?: Cycle;
  targetValue: number;
  actualValue?: number | null;
}

export function useCycles() {
  return useQuery({
    queryKey: ["cycles"],
    queryFn: async () => {
      const { data } = await api.get<{ cycles: Cycle[] }>("/cycles");
      return data.cycles;
    }
  });
}

export function useMyGoals(cycleId?: string) {
  return useQuery({
    queryKey: ["goals", "my", cycleId],
    queryFn: async () => {
      const { data } = await api.get<{ goals: GoalRow[] }>("/goals/my", {
        params: { cycleId }
      });
      return data.goals;
    },
    enabled: Boolean(cycleId)
  });
}

export function useTeamGoals(cycleId?: string) {
  return useQuery({
    queryKey: ["goals", "team", cycleId],
    queryFn: async () => {
      const { data } = await api.get<{ goals: GoalRow[] }>("/goals/team", {
        params: { cycleId }
      });
      return data.goals;
    }
  });
}

export function useApprovalQueue() {
  return useQuery({
    queryKey: ["goals", "approval-queue"],
    queryFn: async () => {
      const { data } = await api.get<{ goals: GoalRow[] }>("/goals/approval-queue");
      return data.goals;
    }
  });
}

export function useSubmitGoals() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (cycleId: string) => api.post("/goals/submit", { cycleId }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["goals"] })
  });
}

export function useSaveDraftGoals() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      cycleId: string;
      goals: Array<{
        thrustArea: string;
        title: string;
        description?: string;
        weightage: number;
        uomType: string;
        targetValue: number;
      }>;
    }) => api.post("/goals/draft", input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["goals"] })
  });
}

export function useUpdateGoal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      id: string;
      thrustArea?: string;
      title?: string;
      description?: string;
      weightage?: number;
      uomType?: string;
      targetValue?: number;
    }) => api.patch(`/goals/${input.id}`, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["goals"] })
  });
}

export function useApproveGoals() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { employeeId: string; cycleId: string }) =>
      api.post("/goals/approve", input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["goals"] })
  });
}

export function useRejectGoals() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { employeeId: string; cycleId: string; note: string }) =>
      api.post("/goals/reject", input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["goals"] })
  });
}

export function useCheckIn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { goalId: string; actualValue: number; status: string; comment?: string }) =>
      api.post("/checkins", input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goals"] });
      queryClient.invalidateQueries({ queryKey: ["reports"] });
    }
  });
}

export function useManagerComment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { checkInId: string; managerComment: string }) =>
      api.post(`/checkins/${input.checkInId}/manager-comment`, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["checkins"] })
  });
}

export function useTeamScores(cycleId?: string) {
  return useQuery({
    queryKey: ["reports", "team-scores", cycleId],
    queryFn: async () => {
      const { data } = await api.get<{
        rows: Array<{
          goalId: string;
          employeeName: string;
          cycle: string;
          title: string;
          thrustArea: string;
          weightage: number;
          progressStatus: string;
          targetValue: number;
          actualValue: number | null;
          score: number | null;
        }>;
      }>("/reports/team-scores", { params: { cycleId } });
      return data.rows;
    }
  });
}

export function useAuditLogs() {
  return useQuery({
    queryKey: ["audit-logs"],
    queryFn: async () => {
      const { data } = await api.get<{ logs: unknown[] }>("/admin/audit-logs");
      return data.logs;
    }
  });
}
