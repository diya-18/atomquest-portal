import { prisma } from "../prisma.js";
import { recordAudit } from "./auditService.js";
import { notifyGoalSubmissionEscalation } from "./notificationService.js";

export async function createGoalSubmissionEscalations(now = new Date()) {
  const cycles = await prisma.cycle.findMany({
    where: {
      status: "OPEN",
      goalSubmissionOpen: { lte: now },
      goalSubmissionDue: { gte: now }
    }
  });

  for (const cycle of cycles) {
    const dueThreshold = new Date(cycle.goalSubmissionOpen);
    dueThreshold.setDate(dueThreshold.getDate() + 3);

    if (now < dueThreshold) {
      continue;
    }

    const employees = await prisma.user.findMany({
      where: {
        role: "EMPLOYEE",
        goals: { none: { cycleId: cycle.id, status: { not: "DRAFT" } } }
      },
      include: { manager: true }
    });

    for (const employee of employees) {
      const reason = "Goal sheet not submitted within 3 days of cycle opening";
      const existingEscalation = await prisma.escalation.findUnique({
        where: {
          userId_cycleId_reason: {
            userId: employee.id,
            cycleId: cycle.id,
            reason
          }
        }
      });

      if (existingEscalation) {
        continue;
      }

      const escalation = await prisma.escalation.create({
        data: {
          userId: employee.id,
          cycleId: cycle.id,
          reason
        }
      });

      await notifyGoalSubmissionEscalation({
        userId: employee.id,
        email: employee.email,
        name: employee.name,
        cycleId: cycle.id,
        cycleName: cycle.name,
        managerEmail: employee.manager?.email
      });

      await recordAudit({
        actorId: employee.id,
        entityType: "Escalation",
        entityId: escalation.id,
        action: "ESCALATE",
        after: escalation
      });
    }
  }
}
