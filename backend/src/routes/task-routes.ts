import { Router } from "express";
import { create, getById, list, remove, update } from "../controllers/task-controller.ts";
import { authorizeTask, deleteImage, getImage, listImages, uploadImage } from "../controllers/task-image-controller.ts";
import { authenticate } from "../middleware/authenticate.ts";
import { uploadImageFile } from "../middleware/upload-image.ts";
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
taskRouter.get("/:id/images", validateTaskId, listImages);
taskRouter.post("/:id/images", validateTaskId, authorizeTask, uploadImageFile, uploadImage);
taskRouter.get("/:id/images/:imageId", validateTaskId, getImage);
taskRouter.delete("/:id/images/:imageId", validateTaskId, deleteImage);
taskRouter.get("/:id", validateTaskId, getById);
taskRouter.put("/:id", validateTaskId, validateTaskUpdate, update);
taskRouter.delete("/:id", validateTaskId, remove);

export default taskRouter;
