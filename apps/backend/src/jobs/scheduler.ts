import cron from "node-cron";
import { createGoalSubmissionEscalations } from "../services/escalation.js";

export function startScheduler() {
  cron.schedule("0 8 * * *", async () => {
    await createGoalSubmissionEscalations();
  });
}
