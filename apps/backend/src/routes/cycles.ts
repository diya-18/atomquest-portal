import { Router } from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { authenticate } from "../middleware/authenticate.js";
import { prisma } from "../prisma.js";

export const cyclesRouter = Router();

cyclesRouter.use(authenticate);

cyclesRouter.get("/", asyncHandler(async (_req, res) => {
  const cycles = await prisma.cycle.findMany({
    orderBy: [{ year: "desc" }, { quarter: "desc" }]
  });

  res.json({ cycles });
}));

cyclesRouter.get("/active", asyncHandler(async (_req, res) => {
  const now = new Date();
  const cycle = await prisma.cycle.findFirst({
    where: {
      status: "OPEN",
      goalSubmissionOpen: { lte: now },
      checkInClose: { gte: now }
    },
    orderBy: [{ year: "desc" }, { quarter: "desc" }]
  });

  res.json({ cycle });
}));
