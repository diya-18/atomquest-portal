import type { AuditAction, Prisma } from "@prisma/client";
import { prisma } from "../prisma.js";

type AuditClient = Pick<typeof prisma, "auditLog"> | Prisma.TransactionClient;

export async function recordAudit(
  input: {
    actorId: string;
    entityType: string;
    entityId: string;
    action: AuditAction;
    before?: unknown;
    after?: unknown;
  },
  client: AuditClient = prisma
) {
  return client.auditLog.create({
    data: {
      actorId: input.actorId,
      entityType: input.entityType,
      entityId: input.entityId,
      action: input.action,
      before: input.before === undefined ? undefined : JSON.parse(JSON.stringify(input.before)),
      after: input.after === undefined ? undefined : JSON.parse(JSON.stringify(input.after))
    }
  });
}
