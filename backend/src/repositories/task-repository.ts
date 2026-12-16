import { Prisma } from "../generated/prisma/client.ts";
import { prisma } from "../config/prisma.ts";
import type { TaskFilters } from "../dto/task-filters.ts";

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

  delete(id: string) {
    return prisma.task.delete({ where: { id } });
  }
};
