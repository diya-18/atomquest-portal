import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { prisma } from "../prisma.js";

export const adminRouter = Router();

adminRouter.use(authenticate, authorize("ADMIN"));

adminRouter.post("/cycles", asyncHandler(async (req, res) => {
  const input = z
    .object({
      name: z.string().trim().min(3),
      year: z.number().int().min(2020),
      quarter: z.number().int().min(1).max(4),
      goalSubmissionOpen: z.coerce.date(),
      goalSubmissionDue: z.coerce.date(),
      checkInOpen: z.coerce.date(),
      checkInClose: z.coerce.date()
    })
    .parse(req.body);

  const cycle = await prisma.cycle.create({ data: input });
  res.status(201).json({ cycle });
}));

adminRouter.get("/cycles", asyncHandler(async (_req, res) => {
  const cycles = await prisma.cycle.findMany({
    orderBy: [{ year: "desc" }, { quarter: "desc" }]
  });

  res.json({ cycles });
}));

adminRouter.post("/users", asyncHandler(async (req, res) => {
  const input = z
    .object({
      email: z.string().email(),
      name: z.string().trim().min(2),
      password: z.string().min(8).optional(),
      role: z.enum(["EMPLOYEE", "MANAGER", "ADMIN"]),
      managerId: z.string().cuid().optional()
    })
    .parse(req.body);

  const user = await prisma.user.create({
    data: {
      email: input.email,
      name: input.name,
      role: input.role,
      managerId: input.managerId,
      passwordHash: input.password ? await bcrypt.hash(input.password, 12) : undefined
    }
  });

  res.status(201).json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      managerId: user.managerId
    }
  });
}));

adminRouter.get("/audit-logs", asyncHandler(async (_req, res) => {
  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 200
  });

  res.json({ logs });
}));
