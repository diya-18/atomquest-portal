import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { config } from "./config.js";
import { adminRouter } from "./routes/admin.js";
import { authRouter } from "./routes/auth.js";
import { checkinsRouter } from "./routes/checkins.js";
import { cyclesRouter } from "./routes/cycles.js";
import { goalsRouter } from "./routes/goals.js";
import { reportsRouter } from "./routes/reports.js";
import { errorHandler } from "./middleware/errorHandler.js";

export const app = express();

const allowedOrigins = (config.FRONTEND_ORIGIN ?? "http://localhost:5173,https://atomquest-portal-frontend.vercel.app")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true
  })
);
app.use(express.json());
app.use(cookieParser());

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api/auth", authRouter);
app.use("/api/cycles", cyclesRouter);
app.use("/api/goals", goalsRouter);
app.use("/api/checkins", checkinsRouter);
app.use("/api/reports", reportsRouter);
app.use("/api/admin", adminRouter);

app.use(errorHandler);
