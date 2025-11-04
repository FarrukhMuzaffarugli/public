import dayjs from "dayjs";
import jwt, { type JwtPayload } from "jsonwebtoken";
import createHttpError from "http-errors";
import { appEnv } from "../config/env";
import { TokenModel } from "../models/Token";

interface TokenPayload {
  sub: string;
  roles: string[];
}

const parseExpiryToDate = (expression: string): Date => {
  const match = expression.trim().match(/^([0-9]+)\s*([smhd])$/i);
  if (!match) {
    throw new Error(`Invalid expiry expression: ${expression}`);
  }

  const value = Number(match[1]);
  const unit = match[2].toLowerCase();

  switch (unit) {
    case "s":
      return dayjs().add(value, "second").toDate();
    case "m":
      return dayjs().add(value, "minute").toDate();
    case "h":
      return dayjs().add(value, "hour").toDate();
    case "d":
      return dayjs().add(value, "day").toDate();
    default:
      throw new Error(`Unsupported expiry unit: ${unit}`);
  }
};

export const generateAccessToken = (payload: TokenPayload): string => {
  return jwt.sign(payload, appEnv.jwt.accessSecret, {
    expiresIn: appEnv.jwt.accessExpiresIn,
  });
};

export const generateRefreshToken = (payload: TokenPayload): string => {
  return jwt.sign(payload, appEnv.jwt.refreshSecret, {
    expiresIn: appEnv.jwt.refreshExpiresIn,
  });
};

export const saveRefreshToken = async (userId: string, token: string): Promise<void> => {
  const expiresAt = parseExpiryToDate(appEnv.jwt.refreshExpiresIn);

  await TokenModel.findOneAndUpdate(
    { user_id: userId },
    {
      user_id: userId,
      token,
      expires_at: expiresAt,
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
};

export const verifyAccessToken = (accessToken: string): JwtPayload & TokenPayload => {
  try {
    return jwt.verify(accessToken, appEnv.jwt.accessSecret) as JwtPayload & TokenPayload;
  } catch (error) {
    throw createHttpError(401, "Invalid or expired access token");
  }
};

export const verifyRefreshToken = async (
  refreshToken: string
): Promise<JwtPayload & TokenPayload> => {
  let decoded: JwtPayload & TokenPayload;
  try {
    decoded = jwt.verify(refreshToken, appEnv.jwt.refreshSecret) as JwtPayload & TokenPayload;
  } catch (error) {
    throw createHttpError(401, "Invalid or expired refresh token");
  }

  const stored = await TokenModel.findOne({ user_id: decoded.sub });
  if (!stored || stored.token !== refreshToken) {
    throw createHttpError(401, "Refresh token not recognized");
  }

  if (dayjs(stored.expires_at).isBefore(dayjs())) {
    throw createHttpError(401, "Refresh token expired");
  }

  return decoded;
};

export const revokeRefreshToken = async (userId: string): Promise<void> => {
  await TokenModel.deleteOne({ user_id: userId });
};

export const issueAuthTokens = async (userId: string, roles: string[]) => {
  const payload: TokenPayload = {
    sub: userId,
    roles,
  };

  const access = generateAccessToken(payload);
  const refresh = generateRefreshToken(payload);
  await saveRefreshToken(userId, refresh);

  return { access, refresh };
};
