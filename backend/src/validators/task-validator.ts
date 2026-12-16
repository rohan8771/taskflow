import type { RequestHandler } from "express";
import { z } from "zod";
import { validateBody } from "../middleware/validate-body.ts";
import { taskFiltersSchema } from "../dto/task-filters.ts";

const createTaskSchema = z.strictObject({
  projectId: z.string().uuid("Project ID must be a valid UUID"),
  title: z.string().trim().min(1, "Task title is required").max(255, "Task title must be at most 255 characters"),
  description: z.string().nullable().optional(),
  status: z.enum(["TODO", "IN_PROGRESS", "DONE"]),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]),
  dueDate: z.iso.datetime({ offset: true }).nullable().optional()
});

const updateTaskSchema = createTaskSchema.omit({ projectId: true });

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;

export const validateTaskCreation = validateBody(createTaskSchema);
export const validateTaskUpdate = validateBody(updateTaskSchema);

export const validateTaskFilters: RequestHandler = (request, response, next) => {
  const result = taskFiltersSchema.safeParse(request.query);

  if (!result.success) {
    response.status(400).json({
      success: false,
      message: "Validation failed",
      errors: result.error.issues.map((issue) => ({
        field: issue.path.map(String).join(".") || "query",
        message: issue.message
      }))
    });
    return;
  }

  request.taskFilters = result.data;
  next();
};

export const validateTaskId: RequestHandler<{ id: string }> = (request, response, next) => {
  if (!z.string().uuid().safeParse(request.params.id).success) {
    response.status(400).json({
      success: false,
      message: "Validation failed",
      errors: [{ field: "id", message: "Task ID must be a valid UUID" }]
    });
    return;
  }

  next();
};
