import type { NextFunction, Request, Response } from "express";

export function attachAuditContext(req: Request, res: Response, next: NextFunction) {
  res.locals.audit = {
    requestId: req.header("x-request-id"),
    actorId: req.user?.id
  };
  next();
}
