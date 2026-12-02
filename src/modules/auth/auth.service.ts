import bcrypt from "bcrypt";
import jwt, { SignOptions } from "jsonwebtoken";
import { env } from "../../config/env";
import { UserRole } from "../../types/express";
import { AppError } from "../../utils/AppError";
import * as authRepository from "./auth.repository";
import { LoginInput, SignupInput } from "./auth.validation";

const SALT_ROUNDS = 10;

export interface LoginResult {
  token: string;
  user: {
    id: number;
    name: string;
    email: string;
    role: UserRole;
  };
}

export const signup = async (
  payload: SignupInput
): Promise<authRepository.SafeUser> => {
  const existingUser = await authRepository.findUserByEmail(payload.email);
  if (existingUser) {
    throw new AppError(409, "Email already registered");
  }

  const passwordHash = await bcrypt.hash(payload.password, SALT_ROUNDS);

  return authRepository.createUser({
    name: payload.name,
    email: payload.email,
    passwordHash,
    role: payload.role,
  });
};

export const login = async (payload: LoginInput): Promise<LoginResult> => {
  const user = await authRepository.findUserByEmail(payload.email);
  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  const isPasswordValid = await bcrypt.compare(payload.password, user.password);
  if (!isPasswordValid) {
    throw new AppError(401, "Invalid email or password");
  }

  const signOptions: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
  };

  const token = jwt.sign(
    { id: user.id, role: user.role },
    env.JWT_SECRET,
    signOptions
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};
