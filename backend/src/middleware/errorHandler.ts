import type { NextFunction, Request, Response } from "express";
import createHttpError from "http-errors";

export const notFoundHandler = (req: Request, _res: Response, next: NextFunction) => {
  next(createHttpError(404, `Route ${req.method} ${req.originalUrl} not found`));
};

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  const error = createHttpError.isHttpError(err)
    ? err
    : createHttpError(500, "Internal Server Error");

  if (process.env.NODE_ENV !== "production") {
    // eslint-disable-next-line no-console
    console.error(err);
  }

  res.status(error.statusCode).json({
    statusCode: error.statusCode,
    message: error.message,
  });
};
