import { Prisma } from "../generated/prisma/client.ts";
import { projectRepository } from "../repositories/project-repository.ts";
import { HttpError } from "../utils/http-error.ts";
import { deleteImageFiles } from "../utils/image-storage.ts";
import type { ProjectInput } from "../validators/project-validator.ts";

export function createProject(userId: string, input: ProjectInput) {
  return projectRepository.create({
    userId,
    name: input.name,
    ...(input.description !== undefined ? { description: input.description } : {})
  });
}

export function getProjects(userId: string) {
  return projectRepository.findAllByUser(userId);
}

export async function getProject(userId: string, projectId: string) {
  const project = await projectRepository.findByIdAndUser(projectId, userId);

  if (!project) {
    throw new HttpError(404, "Project not found");
  }

  return project;
}

function handleProjectWriteError(error: unknown): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
    throw new HttpError(404, "Project not found");
  }
  throw error;
}

export async function updateProject(userId: string, projectId: string, input: ProjectInput) {
  try {
    return await projectRepository.update(projectId, userId, {
      name: input.name,
      description: input.description ?? null
    });
  } catch (error: unknown) {
    handleProjectWriteError(error);
  }
}

export async function deleteProject(userId: string, projectId: string) {
  let storageKeys: string[];
  try {
    storageKeys = await projectRepository.delete(projectId, userId);
  } catch (error: unknown) {
    handleProjectWriteError(error);
  }
  await deleteImageFiles(storageKeys);
}
