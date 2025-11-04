import type { NextFunction, Request, Response } from "express";
import createHttpError from "http-errors";

export const requireRole = (role: string) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    const roles = req.auth?.roles ?? [];

    if (!roles.includes(role)) {
      return next(createHttpError(403, "Forbidden"));
    }

    return next();
  };
};
