import { prisma } from "../config/prisma.ts";

type CreateProjectData = {
  userId: string;
  name: string;
  description?: string | null;
};

type UpdateProjectData = {
  name: string;
  description: string | null;
};

export const projectRepository = {
  create(data: CreateProjectData) {
    return prisma.project.create({ data });
  },

  findAllByUser(userId: string) {
    return prisma.project.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" }
    });
  },

  findByIdAndUser(id: string, userId: string) {
    return prisma.project.findFirst({
      where: { id, userId }
    });
  },

  update(id: string, userId: string, data: UpdateProjectData) {
    return prisma.project.update({
      where: { id, userId },
      data
    });
  },

  delete(id: string, userId: string) {
    return prisma.project.delete({
      where: { id, userId }
    });
  }
};
