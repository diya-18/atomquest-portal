import { Router } from "express";
import { z } from "zod";
import type { Role } from "@atomquest/shared";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import {
  approveGoalSheet,
  deleteGoal,
  rejectGoalSheet,
  saveDraftGoalSheet,
  submitGoalSheet,
  updateGoal
} from "../services/goalService.js";
import { prisma } from "../prisma.js";

export const goalsRouter = Router();

goalsRouter.use(authenticate);

goalsRouter.get("/my", authorize("EMPLOYEE", "MANAGER", "ADMIN"), asyncHandler(async (req, res) => {
  const cycleId = z.string().cuid().optional().parse(req.query.cycleId);
  const goals = await prisma.goal.findMany({
    where: { ownerId: req.user!.id, ...(cycleId ? { cycleId } : {}) },
    orderBy: { createdAt: "asc" }
  });

  res.json({ goals });
}));

goalsRouter.get("/team", authorize("MANAGER", "ADMIN"), asyncHandler(async (req, res) => {
  const cycleId = z.string().cuid().optional().parse(req.query.cycleId);
  const goals = await prisma.goal.findMany({
    where: {
      ...(cycleId ? { cycleId } : {}),
      ...(req.user!.role === "MANAGER" ? { owner: { managerId: req.user!.id } } : {})
    },
    include: { owner: true, cycle: true },
    orderBy: [{ owner: { name: "asc" } }, { createdAt: "asc" }]
  });

  res.json({ goals });
}));

goalsRouter.get("/approval-queue", authorize("MANAGER", "ADMIN"), asyncHandler(async (req, res) => {
  const goals = await prisma.goal.findMany({
    where: {
      status: "SUBMITTED",
      ...(req.user!.role === "MANAGER" ? { owner: { managerId: req.user!.id } } : {})
    },
    include: { owner: true, cycle: true },
    orderBy: [{ cycle: { year: "desc" } }, { owner: { name: "asc" } }]
  });

  res.json({ goals });
}));

goalsRouter.post("/draft", authorize("EMPLOYEE", "MANAGER", "ADMIN"), asyncHandler(async (req, res) => {
  const result = await saveDraftGoalSheet(req.user!.id, req.body);
  res.status(201).json(result);
}));

goalsRouter.post("/shared", authorize("MANAGER", "ADMIN"), asyncHandler(async (req, res) => {
  const input = z
    .object({
      cycleId: z.string().cuid(),
      employeeIds: z.array(z.string().cuid()).min(1),
      primaryOwnerId: z.string().cuid(),
      thrustArea: z.string().trim().min(2).max(120),
      title: z.string().trim().min(3).max(160),
      description: z.string().trim().max(2000).optional(),
      weightage: z.number().int().min(10).max(100),
      uomType: z.enum(["MIN", "MAX", "TIMELINE", "ZERO"]),
      targetValue: z.number().finite().nonnegative()
    })
    .parse(req.body);

  if (!input.employeeIds.includes(input.primaryOwnerId)) {
    input.employeeIds.push(input.primaryOwnerId);
  }

  if (req.user!.role === "MANAGER") {
    const reports = await prisma.user.findMany({
      where: { id: { in: input.employeeIds }, managerId: req.user!.id },
      select: { id: true }
    });
    if (reports.length !== input.employeeIds.length) {
      return res.status(403).json({ message: "Managers can only push shared goals to their own reports" });
    }
  }

  const result = await prisma.$transaction(async (tx) => {
    const group = await tx.sharedGoalGroup.create({
      data: {
        title: input.title,
        primaryOwnerId: input.primaryOwnerId
      }
    });

    await tx.goal.createMany({
      data: input.employeeIds.map((ownerId) => ({
        ownerId,
        cycleId: input.cycleId,
        sharedGroupId: group.id,
        thrustArea: input.thrustArea,
        title: input.title,
        description: input.description,
        weightage: input.weightage,
        uomType: input.uomType,
        targetValue: input.targetValue,
        status: "DRAFT"
      }))
    });

    return group;
  });

  res.status(201).json({ sharedGoalGroup: result });
}));

goalsRouter.patch("/:goalId", authorize("EMPLOYEE", "MANAGER", "ADMIN"), asyncHandler(async (req, res) => {
  const goalId = z.string().cuid().parse(req.params.goalId);
  const goal = await updateGoal(req.user!.id, req.user!.role, { ...req.body, id: goalId });
  res.json({ goal });
}));

goalsRouter.delete("/:goalId", authorize("EMPLOYEE", "MANAGER", "ADMIN"), asyncHandler(async (req, res) => {
  const goalId = z.string().cuid().parse(req.params.goalId);
  await deleteGoal(req.user!.id, req.user!.role, goalId);
  res.status(204).send();
}));

goalsRouter.post("/submit", authorize("EMPLOYEE", "MANAGER", "ADMIN"), asyncHandler(async (req, res) => {
  const { cycleId } = z.object({ cycleId: z.string().cuid() }).parse(req.body);
  const result = await submitGoalSheet(req.user!.id, cycleId);
  res.json(result);
}));

goalsRouter.post(
  "/approve",
  authorize("MANAGER", "ADMIN"),
  asyncHandler(async (req, res) => {
    const input = z
      .object({
        employeeId: z.string().cuid(),
        cycleId: z.string().cuid()
      })
      .parse(req.body);

    const result = await approveGoalSheet(
      req.user!.id,
      input.employeeId,
      input.cycleId,
      req.user!.role as Role
    );

    res.json(result);
  })
);

goalsRouter.post(
  "/reject",
  authorize("MANAGER", "ADMIN"),
  asyncHandler(async (req, res) => {
    const input = z
      .object({
        employeeId: z.string().cuid(),
        cycleId: z.string().cuid(),
        note: z.string().trim().min(3).max(1000)
      })
      .parse(req.body);

    const result = await rejectGoalSheet(
      req.user!.id,
      input.employeeId,
      input.cycleId,
      req.user!.role as Role,
      input.note
    );

    res.json(result);
  })
);
