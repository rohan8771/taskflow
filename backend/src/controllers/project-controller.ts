import type { RequestHandler } from "express";
import { createProject, deleteProject, getProject, getProjects, updateProject } from "../services/project-service.ts";
import type { ProjectInput } from "../validators/project-validator.ts";

export const create: RequestHandler<Record<string, string>, unknown, ProjectInput> = async (request, response) => {
  if (!request.user) {
    throw new Error("Authenticated user is missing");
  }

  const project = await createProject(request.user.id, request.body);

  response.status(201).json({
    success: true,
    message: "Project created successfully",
    data: { project }
  });
};

export const list: RequestHandler = async (request, response) => {
  if (!request.user) {
    throw new Error("Authenticated user is missing");
  }

  const projects = await getProjects(request.user.id);

  response.status(200).json({
    success: true,
    message: "Projects retrieved successfully",
    data: { projects }
  });
};

export const getById: RequestHandler<{ id: string }> = async (request, response) => {
  if (!request.user) {
    throw new Error("Authenticated user is missing");
  }

  const project = await getProject(request.user.id, request.params.id);

  response.status(200).json({
    success: true,
    message: "Project retrieved successfully",
    data: { project }
  });
};

export const update: RequestHandler<{ id: string }, unknown, ProjectInput> = async (request, response) => {
  if (!request.user) {
    throw new Error("Authenticated user is missing");
  }

  const project = await updateProject(request.user.id, request.params.id, request.body);

  response.status(200).json({
    success: true,
    message: "Project updated successfully",
    data: { project }
  });
};

export const remove: RequestHandler<{ id: string }> = async (request, response) => {
  if (!request.user) {
    throw new Error("Authenticated user is missing");
  }

  await deleteProject(request.user.id, request.params.id);

  response.status(200).json({
    success: true,
    message: "Project deleted successfully",
    data: {}
  });
};
