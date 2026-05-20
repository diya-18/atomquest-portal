export type Role = "EMPLOYEE" | "MANAGER" | "ADMIN";

export type GoalStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "MANAGER_APPROVED"
  | "ADMIN_APPROVED"
  | "REJECTED"
  | "LOCKED";

export type UomType = "MIN" | "MAX" | "TIMELINE" | "ZERO";
export type ProgressStatus = "NOT_STARTED" | "ON_TRACK" | "COMPLETED";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  managerId?: string | null;
}

export interface Goal {
  id: string;
  ownerId: string;
  cycleId: string;
  title: string;
  thrustArea: string;
  description?: string | null;
  weightage: number;
  uomType: UomType;
  targetValue: number;
  actualValue?: number | null;
  progressStatus: ProgressStatus;
  status: GoalStatus;
  lockedAt?: string | null;
  sharedGroupId?: string | null;
}

export interface CheckIn {
  id: string;
  goalId: string;
  employeeId: string;
  cycleId: string;
  quarter: number;
  actualValue: number;
  status: ProgressStatus;
  comment?: string | null;
  managerComment?: string | null;
  submittedAt: string;
}

export interface AuditLog {
  id: string;
  actorId: string;
  entityType: string;
  entityId: string;
  action: string;
  before?: unknown;
  after?: unknown;
  createdAt: string;
}
