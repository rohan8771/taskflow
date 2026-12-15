import type { RequestHandler } from "express";
import { z } from "zod";
import { validateBody } from "../middleware/validate-body.ts";

const createProjectSchema = z.strictObject({
  name: z.string().trim().min(1, "Project name is required").max(150, "Project name must be at most 150 characters"),
  description: z.string().nullable().optional()
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;

export const validateProjectCreation = validateBody(createProjectSchema);

export const validateProjectId: RequestHandler<{ id: string }> = (request, response, next) => {
  if (!z.string().uuid().safeParse(request.params.id).success) {
    response.status(400).json({
      success: false,
      message: "Validation failed",
      errors: [{ field: "id", message: "Project ID must be a valid UUID" }]
    });
    return;
  }

  next();
};
