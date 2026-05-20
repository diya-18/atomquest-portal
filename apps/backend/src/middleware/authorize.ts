import type { NextFunction, Request, Response } from "express";
import type { Role } from "@atomquest/shared";
import { HttpError } from "../http.js";

export function authorize(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new HttpError(401, "Authentication required");
    }

    if (!roles.includes(req.user.role)) {
      throw new HttpError(403, "You do not have permission to perform this action");
    }

    next();
  };
}
