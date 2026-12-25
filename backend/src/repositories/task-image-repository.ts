import { prisma } from "../config/prisma.ts";
import { HttpError } from "../utils/http-error.ts";

export const taskImageRepository = {
  list(taskId: string) {
    return prisma.taskImage.findMany({
      where: { taskId },
      select: { id: true }
    });
  },

  find(taskId: string, imageId: string) {
    return prisma.taskImage.findFirst({
      where: { id: imageId, taskId }
    });
  },

  delete(taskId: string, imageId: string, userId: string) {
    return prisma.$transaction(async (transaction) => {
      const tasks = await transaction.$queryRaw<{ id: string }[]>`
        SELECT t.id FROM tasks t
        JOIN projects p ON p.id = t.project_id
        WHERE t.id = ${taskId}::uuid AND p.user_id = ${userId}::uuid
        FOR UPDATE OF t
      `;
      if (tasks.length === 0) {
        throw new HttpError(404, "Task not found");
      }

      const image = await transaction.taskImage.findFirst({
        where: { id: imageId, taskId },
        select: { storageKey: true }
      });
      if (!image) {
        throw new HttpError(404, "Image not found");
      }
      await transaction.taskImage.delete({ where: { id: imageId } });
      return image.storageKey;
    });
  },

  create(taskId: string, userId: string, storageKey: string) {
    return prisma.$transaction(async (transaction) => {
      const tasks = await transaction.$queryRaw<{ id: string }[]>`
        SELECT t.id FROM tasks t
        JOIN projects p ON p.id = t.project_id
        WHERE t.id = ${taskId}::uuid AND p.user_id = ${userId}::uuid
        FOR UPDATE OF t
      `;

      if (tasks.length === 0) {
        throw new HttpError(404, "Task not found");
      }

      const count = await transaction.taskImage.count({ where: { taskId } });
      if (count >= 5) {
        throw new HttpError(400, "A task can have at most 5 images");
      }

      return transaction.taskImage.create({
        data: { taskId, storageKey },
        select: { id: true }
      });
    });
  }
};
