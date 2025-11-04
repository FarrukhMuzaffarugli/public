import type { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { presignUpload } from "../utils/presign";

const presignSchema = z.object({
  key: z.string().min(1),
  contentType: z.string().min(1),
});

export const presign = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { key, contentType } = presignSchema.parse(req.body);
    const result = await presignUpload(key, contentType);
    res.json(result);
  } catch (error) {
    next(error);
  }
};
