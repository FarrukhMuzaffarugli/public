import type { Request, Response, NextFunction } from "express";
import createHttpError from "http-errors";
import { z } from "zod";
import { UserModel } from "../models/User";
import { hashPassword, comparePassword } from "../utils/password";
import { createId } from "../utils/id";
import {
  generateAccessToken,
  issueAuthTokens,
  verifyRefreshToken,
} from "../services/tokenService";
import { mapUser } from "../utils/mappers";

const registerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const refreshSchema = z.object({
  refresh: z.string().min(1),
});

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, email, password } = registerSchema.parse(req.body);

    const existing = await UserModel.findOne({ email });
    if (existing) {
      throw createHttpError(409, "Email already registered");
    }

    const user = await UserModel.create({
      user_id: createId(),
      name,
      email,
      password: await hashPassword(password),
      roles: ["user"],
    });

    res.status(201).json({ id: user.user_id });
  } catch (error) {
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = loginSchema.parse(req.body);

    const user = await UserModel.findOne({ email });
    if (!user) {
      throw createHttpError(401, "Invalid credentials");
    }

    const valid = await comparePassword(password, user.password);
    if (!valid) {
      throw createHttpError(401, "Invalid credentials");
    }

    const tokens = await issueAuthTokens(user.user_id, user.roles);

    res.json(tokens);
  } catch (error) {
    next(error);
  }
};

export const refresh = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refresh: refreshToken } = refreshSchema.parse(req.body);
    const payload = await verifyRefreshToken(refreshToken);
    const access = generateAccessToken({ sub: payload.sub, roles: payload.roles });
    res.json({ access });
  } catch (error) {
    next(error);
  }
};

export const me = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.auth?.id;
    if (!userId) {
      throw createHttpError(401, "Unauthorized");
    }

    const user = await UserModel.findOne({ user_id: userId }).select("-password");
    if (!user) {
      throw createHttpError(404, "User not found");
    }

    res.json(mapUser(user));
  } catch (error) {
    next(error);
  }
};
