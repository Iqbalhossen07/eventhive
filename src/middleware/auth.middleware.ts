import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { env } from "../config/env";
import { JwtUserPayload, UserRole } from "../types/express";
import { AppError } from "../utils/AppError";

const isValidRole = (role: unknown): role is UserRole => {
  return role === "attendee" || role === "organizer";
};

const extractToken = (authHeader: string | undefined): string => {
  if (!authHeader) {
    throw new AppError(401, "Unauthorized: Authentication token is missing");
  }

  const trimmed = authHeader.trim();
  if (!trimmed) {
    throw new AppError(401, "Unauthorized: Authentication token is missing");
  }

  if (/^bearer\s+/i.test(trimmed)) {
    const token = trimmed.replace(/^bearer\s+/i, "").trim();
    if (!token || /\s/.test(token)) {
      throw new AppError(401, "Unauthorized: Malformed authentication token");
    }
    return token;
  }

  if (/\s/.test(trimmed)) {
    throw new AppError(401, "Unauthorized: Malformed authentication token");
  }

  return trimmed;
};

export const authenticate = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const token = extractToken(req.headers.authorization);
  const decoded = jwt.verify(token, env.JWT_SECRET);

  if (typeof decoded !== "object" || decoded === null) {
    throw new AppError(401, "Unauthorized: Invalid token payload");
  }

  const payload = decoded as JwtPayload & Partial<JwtUserPayload>;
  if (typeof payload.id !== "number" || !isValidRole(payload.role)) {
    throw new AppError(401, "Unauthorized: Invalid token payload");
  }

  req.user = {
    id: payload.id,
    role: payload.role,
  };

  next();
};

export const authorize = (...allowedRoles: UserRole[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new AppError(401, "Unauthorized: Authentication required");
    }

    if (!allowedRoles.includes(req.user.role)) {
      throw new AppError(403, "Forbidden: Insufficient role permissions");
    }

    next();
  };
};
