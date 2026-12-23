import { Prisma } from "../generated/prisma/client.ts";
import { prisma } from "../config/prisma.ts";
import type { TaskFilters } from "../dto/task-filters.ts";
import { HttpError } from "../utils/http-error.ts";

type CreateTaskData = {
  projectId: string;
  title: string;
  description?: string | null;
  status: "TODO" | "IN_PROGRESS" | "DONE";
  priority: "LOW" | "MEDIUM" | "HIGH";
  dueDate?: Date | null;
};

type UpdateTaskData = {
  title: string;
  description: string | null;
  status: "TODO" | "IN_PROGRESS" | "DONE";
  priority: "LOW" | "MEDIUM" | "HIGH";
  dueDate: Date | null;
};

export const taskRepository = {
  create(data: CreateTaskData) {
    return prisma.task.create({ data });
  },

  findAllByUser(userId: string, filters: TaskFilters) {
    const now = new Date();
    const andConditions: Prisma.TaskWhereInput[] = [];

    if (filters.overdue === true) {
      andConditions.push({ dueDate: { lt: now } }, { status: { not: "DONE" } });
    } else if (filters.overdue === false) {
      andConditions.push({
        OR: [{ dueDate: null }, { dueDate: { gte: now } }, { status: "DONE" }]
      });
    }

    return prisma.task.findMany({
      where: {
        project: {
          userId,
          ...(filters.projectId !== undefined ? { id: filters.projectId } : {})
        },
        ...(filters.status !== undefined ? { status: filters.status } : {}),
        ...(filters.priority !== undefined ? { priority: filters.priority } : {}),
        ...(filters.createdFrom !== undefined || filters.createdBefore !== undefined
          ? {
              createdAt: {
                ...(filters.createdFrom !== undefined ? { gte: new Date(filters.createdFrom) } : {}),
                ...(filters.createdBefore !== undefined ? { lt: new Date(filters.createdBefore) } : {})
              }
            }
          : {}),
        ...(andConditions.length > 0 ? { AND: andConditions } : {})
      },
      orderBy: { createdAt: "desc" }
    });
  },

  findByIdAndUser(id: string, userId: string) {
    return prisma.task.findFirst({
      where: { id, project: { userId } }
    });
  },

  update(id: string, data: UpdateTaskData) {
    return prisma.task.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
        status: data.status,
        priority: data.priority,
        dueDate: data.dueDate
      }
    });
  },

  delete(id: string, userId: string) {
    return prisma.$transaction(async (transaction) => {
      const tasks = await transaction.$queryRaw<{ id: string }[]>`
        SELECT t.id FROM tasks t
        JOIN projects p ON p.id = t.project_id
        WHERE t.id = ${id}::uuid AND p.user_id = ${userId}::uuid
        FOR UPDATE OF t
      `;
      if (tasks.length === 0) {
        throw new HttpError(404, "Task not found");
      }

      const images = await transaction.taskImage.findMany({
        where: { taskId: id },
        select: { storageKey: true }
      });
      await transaction.task.delete({ where: { id } });
      return images.map((image) => image.storageKey);
    });
  }
};
