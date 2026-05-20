import { app } from "./app.js";
import { config } from "./config.js";
import { startScheduler } from "./jobs/scheduler.js";

app.listen(config.PORT, () => {
  startScheduler();
  console.log(`AtomQuest backend listening on port ${config.PORT}`);
});
