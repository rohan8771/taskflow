import { Router } from "express";
import { getSummary } from "../controllers/dashboard-controller.ts";
import { authenticate } from "../middleware/authenticate.ts";

const dashboardRouter = Router();

dashboardRouter.get("/", authenticate, getSummary);

export default dashboardRouter;
