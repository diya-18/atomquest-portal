import type { Role } from "@atomquest/shared";
import type { Prisma } from "@prisma/client";
import { z } from "zod";
import { recordAudit } from "./auditService.js";
import { HttpError } from "../http.js";
import { prisma } from "../prisma.js";

const goalInputSchema = z.object({
  thrustArea: z.string().trim().min(2).max(120).default("Business Impact"),
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().max(2000).optional(),
  weightage: z.number().int().min(10).max(100),
  uomType: z.enum(["MIN", "MAX", "TIMELINE", "ZERO"]),
  targetValue: z.number().finite().nonnegative(),
  sharedGroupId: z.string().cuid().optional()
});

export const goalSheetSchema = z.object({
  cycleId: z.string().cuid(),
  goals: z.array(goalInputSchema).min(1).max(8)
});

export const goalPatchSchema = goalInputSchema.partial().extend({
  id: z.string().cuid()
});

export async function saveDraftGoalSheet(ownerId: string, input: unknown) {
  const parsed = goalSheetSchema.parse(input);
  ensureGoalWeights(parsed.goals);
  await ensureEditableCycle(parsed.cycleId);

  return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    await tx.goal.deleteMany({
      where: {
        ownerId,
        cycleId: parsed.cycleId,
        status: { in: ["DRAFT", "REJECTED"] }
      }
    });

    return tx.goal.createMany({
      data: parsed.goals.map((goal) => ({
        ...goal,
        ownerId,
        cycleId: parsed.cycleId,
        status: "DRAFT"
      }))
    });
  });
}

export async function updateGoal(ownerId: string, actorRole: Role, input: unknown) {
  const parsed = goalPatchSchema.parse(input);

  return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const existing = await tx.goal.findUnique({ where: { id: parsed.id } });
    if (!existing) {
      throw new HttpError(404, "Goal not found");
    }

    if (existing.ownerId !== ownerId && actorRole !== "ADMIN") {
      if (actorRole !== "MANAGER") {
        throw new HttpError(403, "You can only update your own goals");
      }

      const employee = await tx.user.findUnique({ where: { id: existing.ownerId } });
      if (employee?.managerId !== ownerId) {
        throw new HttpError(403, "Managers can only edit goals for their own reports");
      }
    }

    if (existing.lockedAt && actorRole !== "ADMIN") {
      throw new HttpError(403, "Locked goals can only be changed by an admin");
    }

    const sharedReadOnlyPatch =
      existing.sharedGroupId && (parsed.title !== undefined || parsed.targetValue !== undefined);

    const updated = await tx.goal.update({
      where: { id: parsed.id },
      data: {
        description: parsed.description,
        thrustArea: parsed.thrustArea,
        weightage: parsed.weightage,
        uomType: parsed.uomType,
        sharedGroupId: parsed.sharedGroupId,
        title: sharedReadOnlyPatch ? undefined : parsed.title,
        targetValue: sharedReadOnlyPatch ? undefined : parsed.targetValue,
        status: existing.status === "REJECTED" ? "DRAFT" : existing.status
      }
    });

    await assertOwnerWeights(tx, updated.ownerId, updated.cycleId);
    await recordAudit(
      {
        actorId: ownerId,
        entityType: "Goal",
        entityId: updated.id,
        action: "UPDATE",
        before: existing,
        after: updated
      },
      tx
    );

    return updated;
  });
}

export async function deleteGoal(ownerId: string, actorRole: Role, goalId: string) {
  return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const existing = await tx.goal.findUnique({ where: { id: goalId } });
    if (!existing) {
      throw new HttpError(404, "Goal not found");
    }

    if (existing.ownerId !== ownerId && actorRole !== "ADMIN") {
      throw new HttpError(403, "You can only delete your own goals");
    }

    if (existing.lockedAt && actorRole !== "ADMIN") {
      throw new HttpError(403, "Locked goals can only be deleted by an admin");
    }

    await tx.goal.delete({ where: { id: goalId } });
    await recordAudit(
      {
        actorId: ownerId,
        entityType: "Goal",
        entityId: goalId,
        action: "DELETE",
        before: existing
      },
      tx
    );
  });
}

export async function submitGoalSheet(ownerId: string, cycleId: string) {
  const goals = await prisma.goal.findMany({ where: { ownerId, cycleId } });
  ensureGoalWeights(goals);

  if (goals.length === 0) {
    throw new HttpError(400, "At least one goal is required before submission");
  }

  return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const result = await tx.goal.updateMany({
      where: { ownerId, cycleId, status: { in: ["DRAFT", "REJECTED"] } },
      data: { status: "SUBMITTED" }
    });

    await recordAudit(
      {
        actorId: ownerId,
        entityType: "GoalSheet",
        entityId: `${ownerId}:${cycleId}`,
        action: "SUBMIT",
        after: { ownerId, cycleId, count: result.count }
      },
      tx
    );

    return result;
  });
}

export async function approveGoalSheet(
  managerId: string,
  employeeId: string,
  cycleId: string,
  approverRole: Role
) {
  if (approverRole === "MANAGER") {
    const employee = await prisma.user.findUnique({ where: { id: employeeId } });
    if (employee?.managerId !== managerId) {
      throw new HttpError(403, "Managers can only approve their own reports");
    }
  }

  const nextStatus = "LOCKED";

  return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const result = await tx.goal.updateMany({
      where: {
        ownerId: employeeId,
        cycleId,
        status: { in: approverRole === "ADMIN" ? ["SUBMITTED", "MANAGER_APPROVED"] : ["SUBMITTED"] }
      },
      data: {
        status: nextStatus,
        lockedAt: new Date()
      }
    });

    await recordAudit(
      {
        actorId: managerId,
        entityType: "GoalSheet",
        entityId: `${employeeId}:${cycleId}`,
        action: approverRole === "ADMIN" ? "LOCK" : "APPROVE",
        after: { employeeId, cycleId, count: result.count, status: nextStatus }
      },
      tx
    );

    return result;
  });
}

export async function rejectGoalSheet(
  actorId: string,
  employeeId: string,
  cycleId: string,
  approverRole: Role,
  note: string
) {
  if (approverRole === "MANAGER") {
    const employee = await prisma.user.findUnique({ where: { id: employeeId } });
    if (employee?.managerId !== actorId) {
      throw new HttpError(403, "Managers can only reject their own reports");
    }
  }

  return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const result = await tx.goal.updateMany({
      where: {
        ownerId: employeeId,
        cycleId,
        status: approverRole === "ADMIN" ? "MANAGER_APPROVED" : "SUBMITTED"
      },
      data: { status: "REJECTED", rejectionNote: note }
    });

    await recordAudit(
      {
        actorId,
        entityType: "GoalSheet",
        entityId: `${employeeId}:${cycleId}`,
        action: "REJECT",
        after: { employeeId, cycleId, count: result.count, note }
      },
      tx
    );

    return result;
  });
}

export async function ensureGoalCanChange(goalId: string, actorRole: Role) {
  const goal = await prisma.goal.findUnique({ where: { id: goalId } });
  if (!goal) {
    throw new HttpError(404, "Goal not found");
  }

  if (goal.lockedAt && actorRole !== "ADMIN") {
    throw new HttpError(403, "Locked goals can only be changed by an admin");
  }

  return goal;
}

async function assertOwnerWeights(
  tx: Prisma.TransactionClient,
  ownerId: string,
  cycleId: string
) {
  const ownerGoals = await tx.goal.findMany({ where: { ownerId, cycleId } });
  if (ownerGoals.length > 8) {
    throw new HttpError(400, "A goal sheet cannot contain more than 8 goals");
  }

  for (const goal of ownerGoals) {
    if (goal.weightage < 10) {
      throw new HttpError(400, "Each goal must carry at least 10% weightage");
    }
  }
}

function ensureGoalWeights(goals: Array<{ weightage: number | { toString(): string } }>) {
  const total = goals.reduce((sum, goal) => sum + Number(goal.weightage), 0);

  if (total !== 100) {
    throw new HttpError(400, "Goal weightage must total exactly 100", { total });
  }
}

async function ensureEditableCycle(cycleId: string) {
  const cycle = await prisma.cycle.findUnique({ where: { id: cycleId } });
  const now = new Date();

  if (!cycle) {
    throw new HttpError(404, "Cycle not found");
  }

  if (now < cycle.goalSubmissionOpen || now > cycle.goalSubmissionDue) {
    throw new HttpError(403, "Goal submission window is closed");
  }
}
