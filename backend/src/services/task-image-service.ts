import { randomUUID } from "node:crypto";
import { mkdir, open, readFile, unlink } from "node:fs/promises";
import { fileTypeFromBuffer } from "file-type";
import { taskImageRepository } from "../repositories/task-image-repository.ts";
import { HttpError } from "../utils/http-error.ts";
import { deleteImageFiles, getImagePath, imageDirectory } from "../utils/image-storage.ts";
import { getTask } from "./task-service.ts";

const imageTypes = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp"
} as const;

export async function listTaskImages(userId: string, taskId: string) {
  await getTask(userId, taskId);
  return taskImageRepository.list(taskId);
}

export async function createTaskImage(userId: string, taskId: string, buffer: Buffer) {
  let detectedType;
  try {
    detectedType = await fileTypeFromBuffer(buffer);
  } catch (error: unknown) {
    if (error instanceof Error && error.name === "EndOfStreamError") {
      throw new HttpError(400, "Invalid image file");
    }
    throw error;
  }

  if (!detectedType || !(detectedType.mime in imageTypes)) {
    throw new HttpError(400, "Only JPEG, PNG, and WebP images are supported");
  }

  const extension = imageTypes[detectedType.mime as keyof typeof imageTypes];
  const storageKey = `${randomUUID()}.${extension}`;
  const imagePath = getImagePath(storageKey);
  await mkdir(imageDirectory, { recursive: true, mode: 0o700 });
  let created = false;

  try {
    const file = await open(imagePath, "wx", 0o600);
    created = true;
    try {
      await file.writeFile(buffer);
    } finally {
      await file.close();
    }

    return await taskImageRepository.create(taskId, userId, storageKey);
  } catch (error: unknown) {
    if (created) {
      try {
        await unlink(imagePath);
      } catch (cleanupError: unknown) {
        throw new AggregateError([error, cleanupError], "Failed to clean up image after upload failed");
      }
    }
    throw error;
  }
}

export async function getTaskImage(userId: string, taskId: string, imageId: string) {
  await getTask(userId, taskId);
  const image = await taskImageRepository.find(taskId, imageId);
  if (!image) {
    throw new HttpError(404, "Image not found");
  }

  const data = await readFile(getImagePath(image.storageKey));
  const contentType = image.storageKey.endsWith(".jpg")
    ? "image/jpeg"
    : image.storageKey.endsWith(".png")
      ? "image/png"
      : image.storageKey.endsWith(".webp")
        ? "image/webp"
        : null;
  if (!contentType) {
    throw new Error("Invalid image storage type");
  }

  return { data, contentType };
}

export async function deleteTaskImage(userId: string, taskId: string, imageId: string) {
  const storageKey = await taskImageRepository.delete(taskId, imageId, userId);
  await deleteImageFiles([storageKey]);
}
