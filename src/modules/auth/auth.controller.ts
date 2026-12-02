import { Request, Response } from "express";
import * as authService from "./auth.service";
import { LoginInput, SignupInput } from "./auth.validation";

export const signup = async (req: Request, res: Response): Promise<void> => {
  const user = await authService.signup(req.body as SignupInput);
  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: user,
  });
};

export const login = async (req: Request, res: Response): Promise<void> => {
  const result = await authService.login(req.body as LoginInput);
  res.status(200).json({
    success: true,
    message: "Login successful",
    data: result,
  });
};
