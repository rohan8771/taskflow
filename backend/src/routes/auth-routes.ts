import { Router } from "express";
import { login, register } from "../controllers/auth-controller.ts";
import { validateLogin, validateRegistration } from "../validators/auth-validator.ts";

const authRouter = Router();

authRouter.post("/register", validateRegistration, register);
authRouter.post("/login", validateLogin, login);

export default authRouter;
