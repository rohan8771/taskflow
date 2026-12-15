import type { ErrorRequestHandler, RequestHandler } from "express";
import { HttpError } from "../utils/http-error.ts";

export const notFoundHandler: RequestHandler = (_request, response) => {
  response.status(404).json({
    success: false,
    message: "Route not found",
    errors: []
  });
};

export const errorHandler: ErrorRequestHandler = (error: unknown, _request, response, next) => {
  if (response.headersSent) {
    next(error);
    return;
  }

  if (error instanceof HttpError) {
    response.status(error.statusCode).json({
      success: false,
      message: error.message,
      errors: []
    });
    return;
  }

  if (error instanceof Error && "type" in error) {
    if (error.type === "entity.parse.failed") {
      response.status(400).json({
        success: false,
        message: "Invalid JSON in request body",
        errors: []
      });
      return;
    }

    if (error.type === "entity.too.large") {
      response.status(413).json({
        success: false,
        message: "Request body is too large",
        errors: []
      });
      return;
    }

    if (error.type === "encoding.unsupported" || error.type === "charset.unsupported") {
      response.status(415).json({
        success: false,
        message: "Unsupported request encoding",
        errors: []
      });
      return;
    }
  }

  console.error("Unhandled request error:", error);
  response.status(500).json({
    success: false,
    message: "Internal server error",
    errors: []
  });
};
