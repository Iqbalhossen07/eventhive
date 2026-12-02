import { Router } from "express";
import { validateRequest } from "../../middleware/validate.middleware";
import * as authController from "./auth.controller";
import { loginSchema, signupSchema } from "./auth.validation";

const router = Router();

router.post(
  "/signup",
  validateRequest({ body: signupSchema }),
  authController.signup
);

router.post(
  "/login",
  validateRequest({ body: loginSchema }),
  authController.login
);

export const authRoutes = router;
