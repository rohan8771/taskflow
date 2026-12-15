import express from "express";
import { errorHandler, notFoundHandler } from "./middleware/error-handler.ts";

const app = express();

app.use(express.json());

app.get("/api/health", (_request, response) => {
  response.status(200).json({
    success: true,
    message: "TaskFlow API is healthy",
    data: { status: "ok" }
  });
});

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
