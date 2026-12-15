import { prisma } from "../config/prisma.ts";

type CreateProjectData = {
  userId: string;
  name: string;
  description?: string | null;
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
  }
};
