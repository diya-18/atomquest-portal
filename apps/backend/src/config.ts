import "dotenv/config";
import { z } from "zod";

const emptyToUndefined = (value: unknown) => (value === "" ? undefined : value);

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  JWT_SECRET: z.string().min(24),
  FRONTEND_ORIGIN: z.string().default("http://localhost:5173,https://atomquest-portal-frontend.vercel.app"),
  PORT: z.coerce.number().int().positive().default(4000),
  SMTP_HOST: z.preprocess(emptyToUndefined, z.string().optional()),
  SMTP_PORT: z.preprocess(emptyToUndefined, z.coerce.number().int().positive().optional()),
  SMTP_USER: z.preprocess(emptyToUndefined, z.string().optional()),
  SMTP_PASS: z.preprocess(emptyToUndefined, z.string().optional()),
  SMTP_FROM: z.preprocess(emptyToUndefined, z.string().email().optional()),
  TEAMS_WEBHOOK_URL: z.preprocess(emptyToUndefined, z.string().url().optional())
});

export const config = envSchema.parse(process.env);
