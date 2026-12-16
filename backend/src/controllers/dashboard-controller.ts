import type { RequestHandler } from "express";
import { getDashboard } from "../services/dashboard-service.ts";

export const getSummary: RequestHandler = async (request, response) => {
  if (!request.user) {
    throw new Error("Authenticated user is missing");
  }

  const summary = await getDashboard(request.user.id);

  response.status(200).json({
    success: true,
    message: "Dashboard retrieved successfully",
    data: summary
  });
};
