import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { AppError, FieldError } from "../utils/AppError";

interface PgErrorLike {
  code?: string;
}

const isJsonSyntaxError = (err: unknown): err is SyntaxError & { status: number } => {
  return (
    err instanceof SyntaxError &&
    typeof (err as { status?: unknown }).status === "number" &&
    (err as { status: number }).status === 400
  );
};

const isJwtError = (err: unknown): err is Error => {
  return (
    err instanceof Error &&
    (err.name === "JsonWebTokenError" ||
      err.name === "TokenExpiredError" ||
      err.name === "NotBeforeError")
  );
};

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors && err.errors.length > 0 ? { errors: err.errors } : {}),
    });
    return;
  }

  if (err instanceof ZodError) {
    const errors: FieldError[] = err.issues.map((issue) => ({
      field: issue.path.length > 0 ? issue.path.join(".") : "body",
      message: issue.message,
    }));

    res.status(400).json({
      success: false,
      message: "Validation Error",
      errors,
    });
    return;
  }

  if (isJsonSyntaxError(err)) {
    res.status(400).json({
      success: false,
      message: "Invalid JSON payload",
    });
    return;
  }

  if (isJwtError(err)) {
    res.status(401).json({
      success: false,
      message: "Unauthorized: Invalid or expired token",
    });
    return;
  }

  const pgErr = err as PgErrorLike;
  if (pgErr && typeof pgErr.code === "string") {
    if (pgErr.code === "23505") {
      res.status(409).json({
        success: false,
        message: "Resource already exists",
      });
      return;
    }

    if (pgErr.code === "22P02" || pgErr.code === "23503" || pgErr.code === "23514") {
      res.status(400).json({
        success: false,
        message: "Invalid request data",
      });
      return;
    }
  }

  console.error("Unhandled error:", err);

  res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });
};
