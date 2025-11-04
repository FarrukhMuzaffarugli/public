import type { NextFunction, Request, Response } from "express";
import createHttpError from "http-errors";
import { verifyAccessToken } from "../services/tokenService";

export const requireAuth = (req: Request, _res: Response, next: NextFunction) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return next(createHttpError(401, "Authorization header missing"));
  }

  const token = header.replace("Bearer ", "").trim();
  if (!token) {
    return next(createHttpError(401, "Access token missing"));
  }

  const payload = verifyAccessToken(token);
  req.auth = { id: payload.sub, roles: payload.roles };
  req.tokenPayload = payload;
  return next();
};
