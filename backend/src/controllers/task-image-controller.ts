import type { RequestHandler } from "express";
import { z } from "zod";
import { createTaskImage, deleteTaskImage, getTaskImage, listTaskImages } from "../services/task-image-service.ts";
import { getTask } from "../services/task-service.ts";
import { HttpError } from "../utils/http-error.ts";

export const authorizeTask: RequestHandler<{ id: string }> = async (request, _response, next) => {
  if (!request.user) {
    throw new Error("Authenticated user is missing");
  }
  await getTask(request.user.id, request.params.id);
  next();
};

export const listImages: RequestHandler<{ id: string }> = async (request, response) => {
  if (!request.user) {
    throw new Error("Authenticated user is missing");
  }
  const images = await listTaskImages(request.user.id, request.params.id);
  response.status(200).json({ success: true, message: "Images retrieved successfully", data: { images } });
};

export const uploadImage: RequestHandler<{ id: string }> = async (request, response) => {
  if (!request.user) {
    throw new Error("Authenticated user is missing");
  }
  if (!request.file) {
    throw new HttpError(400, "An image file is required");
  }
  const image = await createTaskImage(request.user.id, request.params.id, request.file.buffer);
  response.status(201).json({ success: true, message: "Image uploaded successfully", data: { image } });
};

export const getImage: RequestHandler<{ id: string; imageId: string }> = async (request, response) => {
  if (!request.user) {
    throw new Error("Authenticated user is missing");
  }
  if (!z.string().uuid().safeParse(request.params.imageId).success) {
    throw new HttpError(400, "Image ID must be a valid UUID");
  }
  const image = await getTaskImage(request.user.id, request.params.id, request.params.imageId);
  response.set({ "Content-Type": image.contentType, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" });
  response.status(200).send(image.data);
};

export const deleteImage: RequestHandler<{ id: string; imageId: string }> = async (request, response) => {
  if (!request.user) {
    throw new Error("Authenticated user is missing");
  }
  if (!z.string().uuid().safeParse(request.params.imageId).success) {
    throw new HttpError(400, "Image ID must be a valid UUID");
  }
  await deleteTaskImage(request.user.id, request.params.id, request.params.imageId);
  response.status(200).json({ success: true, message: "Image deleted successfully", data: {} });
};
