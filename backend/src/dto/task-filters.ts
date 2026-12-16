import { z } from "zod";

export const taskFiltersSchema = z.strictObject({
  status: z.enum(["TODO", "IN_PROGRESS", "DONE"]).optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).optional(),
  projectId: z.string().uuid("Project ID must be a valid UUID").optional(),
  overdue: z.enum(["true", "false"]).transform((value) => value === "true").optional()
});

export type TaskFilters = z.infer<typeof taskFiltersSchema>;
