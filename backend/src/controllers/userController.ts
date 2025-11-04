import type { Request, Response, NextFunction } from "express";
import { UserModel } from "../models/User";
import { mapUser } from "../utils/mappers";

export const listUsers = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await UserModel.find().select("-password").sort({ created_at: -1 });
    res.json(users.map(mapUser));
  } catch (error) {
    next(error);
  }
};
