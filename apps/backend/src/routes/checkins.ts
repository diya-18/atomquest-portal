import { Router } from "express";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { HttpError } from "../http.js";
import { prisma } from "../prisma.js";
import { recordAudit } from "../services/auditService.js";
import { syncSharedAchievement } from "../services/sharedGoal.js";

export const checkinsRouter = Router();

checkinsRouter.use(authenticate);

checkinsRouter.get("/my", authorize("EMPLOYEE", "MANAGER", "ADMIN"), asyncHandler(async (req, res) => {
  const cycleId = z.string().cuid().optional().parse(req.query.cycleId);
  const checkIns = await prisma.checkIn.findMany({
    where: { employeeId: req.user!.id, ...(cycleId ? { cycleId } : {}) },
    include: { goal: true },
    orderBy: { submittedAt: "desc" }
  });

  res.json({ checkIns });
}));

checkinsRouter.post("/", authorize("EMPLOYEE", "MANAGER", "ADMIN"), asyncHandler(async (req, res) => {
  const input = z
    .object({
      goalId: z.string().cuid(),
      actualValue: z.number().finite().nonnegative(),
      status: z.enum(["NOT_STARTED", "ON_TRACK", "COMPLETED"]).default("ON_TRACK"),
      comment: z.string().trim().max(2000).optional()
    })
    .parse(req.body);

  const goal = await prisma.goal.findUnique({
    where: { id: input.goalId },
    include: { cycle: true, sharedGroup: true }
  });

  if (!goal) {
    throw new HttpError(404, "Goal not found");
  }

  if (goal.ownerId !== req.user!.id && req.user!.role !== "ADMIN") {
    throw new HttpError(403, "You can only check in against your own goals");
  }

  const now = new Date();
  if (now < goal.cycle.checkInOpen || now > goal.cycle.checkInClose) {
    throw new HttpError(403, "Check-in window is closed");
  }

  const result = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const checkIn = await tx.checkIn.upsert({
      where: { goalId_quarter: { goalId: goal.id, quarter: goal.cycle.quarter } },
      update: { actualValue: input.actualValue, status: input.status, comment: input.comment },
      create: {
        goalId: goal.id,
        employeeId: goal.ownerId,
        cycleId: goal.cycleId,
        quarter: goal.cycle.quarter,
        actualValue: input.actualValue,
        status: input.status,
        comment: input.comment
      }
    });

    await tx.goal.update({
      where: { id: goal.id },
      data: { actualValue: input.actualValue, progressStatus: input.status }
    });

    if (goal.sharedGroupId && goal.sharedGroup?.primaryOwnerId === goal.ownerId) {
      await syncSharedAchievement(goal.sharedGroupId, input.actualValue, tx);
    }

    await recordAudit(
      {
        actorId: req.user!.id,
        entityType: "CheckIn",
        entityId: checkIn.id,
        action: "CHECK_IN",
        after: checkIn
      },
      tx
    );

    return checkIn;
  });

  res.status(201).json({ checkIn: result });
}));

checkinsRouter.post(
  "/:checkInId/manager-comment",
  authorize("MANAGER", "ADMIN"),
  asyncHandler(async (req, res) => {
    const checkInId = z.string().cuid().parse(req.params.checkInId);
    const input = z
      .object({
        managerComment: z.string().trim().min(2).max(2000)
      })
      .parse(req.body);

    const checkIn = await prisma.checkIn.findUnique({
      where: { id: checkInId },
      include: { employee: true }
    });

    if (!checkIn) {
      throw new HttpError(404, "Check-in not found");
    }

    if (req.user!.role === "MANAGER" && checkIn.employee.managerId !== req.user!.id) {
      throw new HttpError(403, "Managers can only comment on their own team's check-ins");
    }

    const updated = await prisma.checkIn.update({
      where: { id: checkInId },
      data: {
        managerComment: input.managerComment,
        managerCommentedAt: new Date()
      }
    });

    await recordAudit({
      actorId: req.user!.id,
      entityType: "CheckIn",
      entityId: updated.id,
      action: "UPDATE",
      before: checkIn,
      after: updated
    });

    res.json({ checkIn: updated });
  })
);
