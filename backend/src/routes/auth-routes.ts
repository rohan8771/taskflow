import { Router } from "express";
import { forgotPassword, getCurrentUser, login, register, reset } from "../controllers/auth-controller.ts";
import { authenticate } from "../middleware/authenticate.ts";
import { validateForgotPassword, validateLogin, validateRegistration, validateResetPassword } from "../validators/auth-validator.ts";

const authRouter = Router();

authRouter.post("/register", validateRegistration, register);
authRouter.post("/login", validateLogin, login);
authRouter.post("/forgot-password", validateForgotPassword, forgotPassword);
authRouter.post("/reset-password", validateResetPassword, reset);
authRouter.get("/me", authenticate, getCurrentUser);

export default authRouter;
