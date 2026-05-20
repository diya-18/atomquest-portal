import { Router } from "express";
import { z } from "zod";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { prisma } from "../prisma.js";
import { calculateScore } from "../services/scoreEngine.js";

export const reportsRouter = Router();

reportsRouter.use(authenticate, authorize("MANAGER", "ADMIN"));

reportsRouter.get("/team-scores", asyncHandler(async (req, res) => {
  const cycleId = z.string().cuid().optional().parse(req.query.cycleId);
  const goals = await prisma.goal.findMany({
    where:
      req.user!.role === "MANAGER"
        ? { owner: { managerId: req.user!.id }, ...(cycleId ? { cycleId } : {}) }
        : cycleId
          ? { cycleId }
          : undefined,
    include: { owner: true, cycle: true }
  });

  const rows = goals.map((goal) => ({
    goalId: goal.id,
    employeeId: goal.ownerId,
    employeeName: goal.owner.name,
    cycle: goal.cycle.name,
    title: goal.title,
    thrustArea: goal.thrustArea,
    weightage: goal.weightage,
    progressStatus: goal.progressStatus,
    targetValue: Number(goal.targetValue),
    actualValue: goal.actualValue === null ? null : Number(goal.actualValue),
    score:
      goal.actualValue === null
        ? null
        : calculateScore(
            goal.uomType,
            Number(goal.targetValue),
            Number(goal.actualValue)
          )
  }));

  res.json({ rows });
}));

reportsRouter.get("/team-scores.csv", asyncHandler(async (req, res) => {
  const cycleId = z.string().cuid().optional().parse(req.query.cycleId);
  const goals = await prisma.goal.findMany({
    where:
      req.user!.role === "MANAGER"
        ? { owner: { managerId: req.user!.id }, ...(cycleId ? { cycleId } : {}) }
        : cycleId
          ? { cycleId }
          : undefined,
    include: { owner: true, cycle: true },
    orderBy: [{ owner: { name: "asc" } }, { title: "asc" }]
  });

  const headers = [
    "Employee",
    "Email",
    "Cycle",
    "Goal",
    "Thrust Area",
    "Weightage",
    "Status",
    "UoM",
    "Target",
    "Actual",
    "Score"
  ];

  const lines = goals.map((goal) => {
    const score =
      goal.actualValue === null
        ? ""
        : calculateScore(goal.uomType, Number(goal.targetValue), Number(goal.actualValue));

    return [
      goal.owner.name,
      goal.owner.email,
      goal.cycle.name,
      goal.title,
      goal.thrustArea,
      goal.weightage,
      goal.progressStatus,
      goal.uomType,
      Number(goal.targetValue),
      goal.actualValue === null ? "" : Number(goal.actualValue),
      score ?? ""
    ]
      .map(csvCell)
      .join(",");
  });

  res.header("content-type", "text/csv; charset=utf-8");
  res.attachment("atomquest-team-scores.csv");
  res.send([headers.map(csvCell).join(","), ...lines].join("\n"));
}));

function csvCell(value: unknown) {
  const text = String(value ?? "");
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}
