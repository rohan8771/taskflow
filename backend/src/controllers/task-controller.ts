import type { RequestHandler } from "express";
import { createTask, deleteTask, getTask, getTasks, updateTask } from "../services/task-service.ts";
import type { CreateTaskInput, UpdateTaskInput } from "../validators/task-validator.ts";

export const create: RequestHandler<Record<string, string>, unknown, CreateTaskInput> = async (request, response) => {
  if (!request.user) {
    throw new Error("Authenticated user is missing");
  }

  const task = await createTask(request.user.id, request.body);

  response.status(201).json({
    success: true,
    message: "Task created successfully",
    data: { task }
  });
};

export const list: RequestHandler = async (request, response) => {
  if (!request.user) {
    throw new Error("Authenticated user is missing");
  }

  if (!request.taskFilters) {
    throw new Error("Validated task filters are missing");
  }

  const tasks = await getTasks(request.user.id, request.taskFilters);

  response.status(200).json({
    success: true,
    message: "Tasks retrieved successfully",
    data: { tasks }
  });
};

export const getById: RequestHandler<{ id: string }> = async (request, response) => {
  if (!request.user) {
    throw new Error("Authenticated user is missing");
  }

  const task = await getTask(request.user.id, request.params.id);

  response.status(200).json({
    success: true,
    message: "Task retrieved successfully",
    data: { task }
  });
};

export const update: RequestHandler<{ id: string }, unknown, UpdateTaskInput> = async (request, response) => {
  if (!request.user) {
    throw new Error("Authenticated user is missing");
  }

  const task = await updateTask(request.user.id, request.params.id, request.body);

  response.status(200).json({
    success: true,
    message: "Task updated successfully",
    data: { task }
  });
};

export const remove: RequestHandler<{ id: string }> = async (request, response) => {
  if (!request.user) {
    throw new Error("Authenticated user is missing");
  }

  await deleteTask(request.user.id, request.params.id);

  response.status(200).json({
    success: true,
    message: "Task deleted successfully",
    data: {}
  });
};
