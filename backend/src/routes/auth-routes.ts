import { Router } from "express";
import { register } from "../controllers/auth-controller.ts";
import { validateRegistration } from "../validators/auth-validator.ts";

const authRouter = Router();

authRouter.post("/register", validateRegistration, register);

export default authRouter;
