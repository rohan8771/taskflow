import { projectRepository } from "../repositories/project-repository.ts";
import { HttpError } from "../utils/http-error.ts";
import type { CreateProjectInput } from "../validators/project-validator.ts";

export function createProject(userId: string, input: CreateProjectInput) {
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
