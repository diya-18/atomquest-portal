import type { Prisma } from "@prisma/client";
import { prisma } from "../prisma.js";

export async function syncSharedAchievement(
  sharedGroupId: string,
  actualValue: number,
  client: Prisma.TransactionClient = prisma
) {
  return client.goal.updateMany({
    where: { sharedGroupId },
    data: { actualValue }
  });
}
