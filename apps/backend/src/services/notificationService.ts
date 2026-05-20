import nodemailer from "nodemailer";
import { config } from "../config.js";
import { prisma } from "../prisma.js";

interface NotificationInput {
  userId?: string;
  cycleId?: string;
  destination: string;
  subject: string;
  body: string;
}

export async function sendEmailNotification(input: NotificationInput) {
  const notification = await prisma.notification.create({
    data: {
      userId: input.userId,
      cycleId: input.cycleId,
      channel: "EMAIL",
      destination: input.destination,
      subject: input.subject,
      body: input.body,
      status: "PENDING"
    }
  });

  if (!config.SMTP_HOST || !config.SMTP_FROM) {
    return markNotificationFailed(notification.id, "SMTP is not configured");
  }

  try {
    const transporter = nodemailer.createTransport({
      host: config.SMTP_HOST,
      port: config.SMTP_PORT ?? 587,
      secure: (config.SMTP_PORT ?? 587) === 465,
      auth:
        config.SMTP_USER && config.SMTP_PASS
          ? { user: config.SMTP_USER, pass: config.SMTP_PASS }
          : undefined
    });

    await transporter.sendMail({
      from: config.SMTP_FROM,
      to: input.destination,
      subject: input.subject,
      text: input.body
    });

    return markNotificationSent(notification.id);
  } catch (error) {
    return markNotificationFailed(notification.id, errorMessage(error));
  }
}

export async function sendTeamsNotification(input: NotificationInput) {
  const notification = await prisma.notification.create({
    data: {
      userId: input.userId,
      cycleId: input.cycleId,
      channel: "TEAMS",
      destination: input.destination,
      subject: input.subject,
      body: input.body,
      status: "PENDING"
    }
  });

  if (!config.TEAMS_WEBHOOK_URL) {
    return markNotificationFailed(notification.id, "Teams webhook is not configured");
  }

  try {
    const response = await fetch(config.TEAMS_WEBHOOK_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: input.subject,
        text: input.body
      })
    });

    if (!response.ok) {
      throw new Error(`Teams webhook returned ${response.status}`);
    }

    return markNotificationSent(notification.id);
  } catch (error) {
    return markNotificationFailed(notification.id, errorMessage(error));
  }
}

export async function notifyGoalSubmissionEscalation(input: {
  userId: string;
  email: string;
  name: string;
  cycleId: string;
  cycleName: string;
  managerEmail?: string | null;
}) {
  const subject = `AtomQuest reminder: ${input.cycleName} goals are pending`;
  const body = [
    `Hi ${input.name},`,
    "",
    `Your ${input.cycleName} goal sheet is still pending submission.`,
    "Please submit it so your manager can review it before the cycle window closes."
  ].join("\n");

  await sendEmailNotification({
    userId: input.userId,
    cycleId: input.cycleId,
    destination: input.email,
    subject,
    body
  });

  if (input.managerEmail) {
    await sendEmailNotification({
      userId: input.userId,
      cycleId: input.cycleId,
      destination: input.managerEmail,
      subject: `AtomQuest escalation: ${input.name} has not submitted goals`,
      body: `${input.name} has not submitted goals for ${input.cycleName}.`
    });
  }

  await sendTeamsNotification({
    userId: input.userId,
    cycleId: input.cycleId,
    destination: config.TEAMS_WEBHOOK_URL ?? "unconfigured-teams-webhook",
    subject: "AtomQuest goal submission escalation",
    body: `${input.name} has not submitted goals for ${input.cycleName}.`
  });
}

async function markNotificationSent(id: string) {
  return prisma.notification.update({
    where: { id },
    data: { status: "SENT", sentAt: new Date(), error: null }
  });
}

async function markNotificationFailed(id: string, error: string) {
  return prisma.notification.update({
    where: { id },
    data: { status: "FAILED", error }
  });
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Unknown notification error";
}
