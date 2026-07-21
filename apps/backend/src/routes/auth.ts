import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { config } from "../config.js";
import { HttpError } from "../http.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { authenticate } from "../middleware/authenticate.js";
import { prisma } from "../prisma.js";

export const authRouter = Router();

authRouter.get("/me", authenticate, asyncHandler(async (req, res) => {
  res.json({ user: req.user });
}));

authRouter.post("/bootstrap-admin", asyncHandler(async (req, res) => {
  const existingAdmin = await prisma.user.findFirst({ where: { role: "ADMIN" } });
  if (existingAdmin) {
    throw new HttpError(409, "Admin user already exists");
  }

  const input = z
    .object({
      email: z.string().email(),
      name: z.string().trim().min(2),
      password: z.string().min(8)
    })
    .parse(req.body);

  const user = await prisma.user.create({
    data: {
      email: input.email,
      name: input.name,
      role: "ADMIN",
      passwordHash: await bcrypt.hash(input.password, 12)
    }
  });

  res.status(201).json({
    user: { id: user.id, email: user.email, name: user.name, role: user.role }
  });
}));

authRouter.post("/login", asyncHandler(async (req, res) => {
  const input = z
    .object({
      email: z.string().email(),
      password: z.string().min(8)
    })
    .parse(req.body);

  const user = await prisma.user.findUnique({ where: { email: input.email } });
  const passwordMatches =
    user?.passwordHash && (await bcrypt.compare(input.password, user.passwordHash));

  if (!user || !passwordMatches) {
    throw new HttpError(401, "Invalid email or password");
  }

  const payload = {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    managerId: user.managerId
  };

  const accessToken = jwt.sign(payload, config.JWT_SECRET, { expiresIn: "8h" });

res.cookie("accessToken", accessToken, {
  httpOnly: true,
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  secure: process.env.NODE_ENV === "production",
  maxAge: 8 * 60 * 60 * 1000
});

  res.json({ user: payload });
}));

authRouter.post("/logout", (_req, res) => {
  res.clearCookie("accessToken", {
    httpOnly: true,
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    secure: process.env.NODE_ENV === "production"
  });
  res.status(204).send();
});
