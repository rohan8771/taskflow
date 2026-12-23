import { z } from "zod";

export const taskFiltersSchema = z.strictObject({
  status: z.enum(["TODO", "IN_PROGRESS", "DONE"]).optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).optional(),
  projectId: z.string().uuid("Project ID must be a valid UUID").optional(),
  overdue: z.enum(["true", "false"]).transform((value) => value === "true").optional(),
  createdFrom: z.iso.datetime({ offset: true }).optional(),
  createdBefore: z.iso.datetime({ offset: true }).optional()
}).refine(
  ({ createdFrom, createdBefore }) =>
    !createdFrom || !createdBefore || new Date(createdFrom) < new Date(createdBefore),
  { path: ["createdBefore"], message: "End time must be after start time" }
);

export type TaskFilters = z.infer<typeof taskFiltersSchema>;
