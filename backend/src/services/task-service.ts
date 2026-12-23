import { Prisma } from "../generated/prisma/client.ts";
import { projectRepository } from "../repositories/project-repository.ts";
import { taskRepository } from "../repositories/task-repository.ts";
import type { TaskFilters } from "../dto/task-filters.ts";
import { HttpError } from "../utils/http-error.ts";
import { deleteImageFiles } from "../utils/image-storage.ts";
import type { CreateTaskInput, UpdateTaskInput } from "../validators/task-validator.ts";

export async function createTask(userId: string, input: CreateTaskInput) {
  const project = await projectRepository.findByIdAndUser(input.projectId, userId);

  if (!project) {
    throw new HttpError(404, "Project not found");
  }

  return taskRepository.create({
    projectId: input.projectId,
    title: input.title,
    ...(input.description !== undefined ? { description: input.description } : {}),
    status: input.status,
    priority: input.priority,
    ...(input.dueDate !== undefined
      ? { dueDate: input.dueDate === null ? null : new Date(input.dueDate) }
      : {})
  });
}

export function getTasks(userId: string, filters: TaskFilters) {
  return taskRepository.findAllByUser(userId, filters);
}

export async function getTask(userId: string, taskId: string) {
  const task = await taskRepository.findByIdAndUser(taskId, userId);

  if (!task) {
    throw new HttpError(404, "Task not found");
  }

  return task;
}

function handleTaskWriteError(error: unknown): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
    throw new HttpError(404, "Task not found");
  }
  throw error;
}

export async function updateTask(userId: string, taskId: string, input: UpdateTaskInput) {
  await getTask(userId, taskId);

  try {
    return await taskRepository.update(taskId, {
      title: input.title,
      description: input.description ?? null,
      status: input.status,
      priority: input.priority,
      dueDate: input.dueDate ? new Date(input.dueDate) : null
    });
  } catch (error: unknown) {
    handleTaskWriteError(error);
  }
}

export async function deleteTask(userId: string, taskId: string) {
  let storageKeys: string[];
  try {
    storageKeys = await taskRepository.delete(taskId, userId);
  } catch (error: unknown) {
    handleTaskWriteError(error);
  }
  await deleteImageFiles(storageKeys);
}
