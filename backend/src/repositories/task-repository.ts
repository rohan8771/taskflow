import { prisma } from "../config/prisma.ts";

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

  findAllByUser(userId: string) {
    return prisma.task.findMany({
      where: { project: { userId } },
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
