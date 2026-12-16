import { Router } from "express";
import { create, getById, list, remove, update } from "../controllers/task-controller.ts";
import { authenticate } from "../middleware/authenticate.ts";
import {
  validateTaskCreation,
  validateTaskFilters,
  validateTaskId,
  validateTaskUpdate
} from "../validators/task-validator.ts";

const taskRouter = Router();

taskRouter.use(authenticate);
taskRouter.post("/", validateTaskCreation, create);
taskRouter.get("/", validateTaskFilters, list);
taskRouter.get("/:id", validateTaskId, getById);
taskRouter.put("/:id", validateTaskId, validateTaskUpdate, update);
taskRouter.delete("/:id", validateTaskId, remove);

export default taskRouter;
