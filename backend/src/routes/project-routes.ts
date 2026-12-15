import { Router } from "express";
import { create, getById, list } from "../controllers/project-controller.ts";
import { authenticate } from "../middleware/authenticate.ts";
import { validateProjectCreation, validateProjectId } from "../validators/project-validator.ts";

const projectRouter = Router();

projectRouter.use(authenticate);
projectRouter.post("/", validateProjectCreation, create);
projectRouter.get("/", list);
projectRouter.get("/:id", validateProjectId, getById);

export default projectRouter;
