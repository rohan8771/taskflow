import type { RequestHandler } from "express";
import {
  getOverdueTasksReport,
  getProjectSummary,
  getTaskSummaryReport
} from "../services/report-service.ts";

export const taskSummary: RequestHandler = async (request, response) => {
  if (!request.user) {
    throw new Error("Authenticated user is missing");
  }

  const summary = await getTaskSummaryReport(request.user.id);

  response.status(200).json({
    success: true,
    message: "Task summary report retrieved successfully",
    data: summary
  });
};

export const overdueTasks: RequestHandler = async (request, response) => {
  if (!request.user) {
    throw new Error("Authenticated user is missing");
  }

  const report = await getOverdueTasksReport(request.user.id);

  response.status(200).json({
    success: true,
    message: "Overdue tasks report retrieved successfully",
    data: report
  });
};

export const projectSummary: RequestHandler = async (request, response) => {
  if (!request.user) {
    throw new Error("Authenticated user is missing");
  }

  const projects = await getProjectSummary(request.user.id);

  response.status(200).json({
    success: true,
    message: "Project summary report retrieved successfully",
    data: { projects }
  });
};
