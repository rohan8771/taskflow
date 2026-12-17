import cors from "cors";
import express from "express";
import { env } from "./config/env.ts";
import { prisma } from "./config/prisma.ts";
import { errorHandler, notFoundHandler } from "./middleware/error-handler.ts";
import authRouter from "./routes/auth-routes.ts";
import dashboardRouter from "./routes/dashboard-routes.ts";
import projectRouter from "./routes/project-routes.ts";
import reportRouter from "./routes/report-routes.ts";
import taskRouter from "./routes/task-routes.ts";

const app = express();

app.use(cors({ origin: env.frontendOrigins }));
app.use(express.json());
app.use("/api/auth", authRouter);
app.use("/api/dashboard", dashboardRouter);
app.use("/api/projects", projectRouter);
app.use("/api/reports", reportRouter);
app.use("/api/tasks", taskRouter);

app.get("/api/health", (_request, response) => {
  response.status(200).json({
    success: true,
    message: "TaskFlow API is healthy",
    data: { status: "ok" }
  });
});

app.get("/api/health/db", async (_request, response) => {
  await prisma.$queryRaw`SELECT 1`;
  response.status(200).json({
    success: true,
    message: "Database connection is healthy",
    data: { status: "ok" }
  });
});

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
