import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  PORT: z.string().default("4000"),
  MONGO_URI: z.string().url().or(z.string().startsWith("mongodb")),
  JWT_ACCESS_SECRET: z.string().min(16),
  JWT_REFRESH_SECRET: z.string().min(16),
  JWT_ACCESS_EXPIRES: z.string().default("15m"),
  JWT_REFRESH_EXPIRES: z.string().default("30d"),
  AWS_REGION: z.string(),
  AWS_ACCESS_KEY_ID: z.string(),
  AWS_SECRET_ACCESS_KEY: z.string(),
  AWS_S3_BUCKET: z.string(),
  CLOUDFRONT_DOMAIN: z.string().optional(),
  CORS_ORIGINS: z.string().optional(),
});

const parsed = envSchema.parse(process.env);

export const appEnv = {
  port: Number(parsed.PORT) || 4000,
  mongoUri: parsed.MONGO_URI,
  jwt: {
    accessSecret: parsed.JWT_ACCESS_SECRET,
    refreshSecret: parsed.JWT_REFRESH_SECRET,
    accessExpiresIn: parsed.JWT_ACCESS_EXPIRES,
    refreshExpiresIn: parsed.JWT_REFRESH_EXPIRES,
  },
  aws: {
    region: parsed.AWS_REGION,
    accessKeyId: parsed.AWS_ACCESS_KEY_ID,
    secretAccessKey: parsed.AWS_SECRET_ACCESS_KEY,
    bucket: parsed.AWS_S3_BUCKET,
    cloudfrontDomain: parsed.CLOUDFRONT_DOMAIN ?? null,
  },
  corsOrigins: parsed.CORS_ORIGINS
    ? parsed.CORS_ORIGINS.split(",").map((origin) => origin.trim()).filter(Boolean)
    : [],
} as const;

export type AppEnv = typeof appEnv;
