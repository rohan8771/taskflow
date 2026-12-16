import type { TaskFilters } from "../dto/task-filters.ts";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        name: string;
        email: string;
        createdAt: Date;
      };
      taskFilters?: TaskFilters;
    }
  }
}

export {};
