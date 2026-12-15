import { Router } from "express";
import { getCurrentUser, login, register } from "../controllers/auth-controller.ts";
import { authenticate } from "../middleware/authenticate.ts";
import { validateLogin, validateRegistration } from "../validators/auth-validator.ts";

const authRouter = Router();

authRouter.post("/register", validateRegistration, register);
authRouter.post("/login", validateLogin, login);
authRouter.get("/me", authenticate, getCurrentUser);

export default authRouter;
