import { Router } from "express";
import { create, getById, list, remove, update } from "../controllers/project-controller.ts";
import { authenticate } from "../middleware/authenticate.ts";
import { validateProject, validateProjectId } from "../validators/project-validator.ts";

const projectRouter = Router();

projectRouter.use(authenticate);
projectRouter.post("/", validateProject, create);
projectRouter.get("/", list);
projectRouter.get("/:id", validateProjectId, getById);
projectRouter.put("/:id", validateProjectId, validateProject, update);
projectRouter.delete("/:id", validateProjectId, remove);

export default projectRouter;
