import { Router } from "express";
import { change, forgotPassword, getCurrentUser, login, register, reset } from "../controllers/auth-controller.ts";
import { authenticate } from "../middleware/authenticate.ts";
import { validateChangePassword, validateForgotPassword, validateLogin, validateRegistration, validateResetPassword } from "../validators/auth-validator.ts";

const authRouter = Router();

authRouter.post("/register", validateRegistration, register);
authRouter.post("/login", validateLogin, login);
authRouter.post("/forgot-password", validateForgotPassword, forgotPassword);
authRouter.post("/reset-password", validateResetPassword, reset);
authRouter.post("/change-password", authenticate, validateChangePassword, change);
authRouter.get("/me", authenticate, getCurrentUser);

export default authRouter;
