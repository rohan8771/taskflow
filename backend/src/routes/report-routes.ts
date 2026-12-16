import { Router } from "express";
import { overdueTasks, projectSummary, taskSummary } from "../controllers/report-controller.ts";
import { authenticate } from "../middleware/authenticate.ts";

const reportRouter = Router();

reportRouter.use(authenticate);
reportRouter.get("/task-summary", taskSummary);
reportRouter.get("/overdue-tasks", overdueTasks);
reportRouter.get("/project-summary", projectSummary);

export default reportRouter;
