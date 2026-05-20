import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("Password123!", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@atomquest.local" },
    update: {},
    create: {
      email: "admin@atomquest.local",
      name: "Asha Admin",
      role: "ADMIN",
      passwordHash
    }
  });

  const manager = await prisma.user.upsert({
    where: { email: "manager@atomquest.local" },
    update: {},
    create: {
      email: "manager@atomquest.local",
      name: "Mira Manager",
      role: "MANAGER",
      passwordHash
    }
  });

  const employee = await prisma.user.upsert({
    where: { email: "employee@atomquest.local" },
    update: { managerId: manager.id },
    create: {
      email: "employee@atomquest.local",
      name: "Evan Employee",
      role: "EMPLOYEE",
      managerId: manager.id,
      passwordHash
    }
  });

  const now = new Date();
  const year = now.getFullYear();
  const quarter = Math.floor(now.getMonth() / 3) + 1;
  const cycle = await prisma.cycle.upsert({
    where: { year_quarter: { year, quarter } },
    update: { status: "OPEN" },
    create: {
      name: `FY${year} Q${quarter}`,
      year,
      quarter,
      status: "OPEN",
      goalSubmissionOpen: new Date(year, now.getMonth(), 1),
      goalSubmissionDue: new Date(year, now.getMonth() + 1, 15),
      checkInOpen: new Date(year, now.getMonth(), 1),
      checkInClose: new Date(year, now.getMonth() + 2, 28)
    }
  });

  const existingGoals = await prisma.goal.count({
    where: { ownerId: employee.id, cycleId: cycle.id }
  });

  if (existingGoals === 0) {
    await prisma.goal.createMany({
      data: [
        {
          ownerId: employee.id,
          cycleId: cycle.id,
          title: "Launch customer impact dashboard",
          description: "Publish a manager-ready dashboard for adoption and ROI indicators.",
          weightage: 40,
          uomType: "MIN",
          targetValue: 100,
          actualValue: 76,
          status: "SUBMITTED"
        },
        {
          ownerId: employee.id,
          cycleId: cycle.id,
          title: "Reduce reporting cycle time",
          description: "Improve weekly report generation turnaround.",
          weightage: 30,
          uomType: "MAX",
          targetValue: 2,
          actualValue: 3,
          status: "SUBMITTED"
        },
        {
          ownerId: employee.id,
          cycleId: cycle.id,
          title: "Complete AI governance training",
          description: "Finish internal training and publish team notes.",
          weightage: 30,
          uomType: "ZERO",
          targetValue: 0,
          actualValue: 0,
          status: "SUBMITTED"
        }
      ]
    });
  }

  console.log("Seeded AtomQuest demo data");
  console.table([
    { role: admin.role, email: admin.email, password: "Password123!" },
    { role: manager.role, email: manager.email, password: "Password123!" },
    { role: employee.role, email: employee.email, password: "Password123!" }
  ]);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
