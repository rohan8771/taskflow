import { prisma } from "../config/prisma.ts";
import { HttpError } from "../utils/http-error.ts";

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
    return prisma.$transaction(async (transaction) => {
      const projects = await transaction.$queryRaw<{ id: string }[]>`
        SELECT id FROM projects
        WHERE id = ${id}::uuid AND user_id = ${userId}::uuid
        FOR UPDATE
      `;
      if (projects.length === 0) {
        throw new HttpError(404, "Project not found");
      }

      await transaction.$queryRaw`
        SELECT id FROM tasks WHERE project_id = ${id}::uuid
        ORDER BY id FOR UPDATE
      `;
      const images = await transaction.taskImage.findMany({
        where: { task: { projectId: id } },
        select: { storageKey: true }
      });
      await transaction.project.delete({ where: { id, userId } });
      return images.map((image) => image.storageKey);
    });
  }
};
