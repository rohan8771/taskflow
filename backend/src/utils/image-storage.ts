import { unlink } from "node:fs/promises";
import { basename, join, resolve } from "node:path";
import { HttpError } from "./http-error.ts";

export const imageDirectory = resolve("uploads", "task-images");

export function getImagePath(storageKey: string) {
  if (basename(storageKey) !== storageKey || storageKey === "." || storageKey === "..") {
    throw new Error("Invalid image storage key");
  }
  return join(imageDirectory, storageKey);
}

export async function deleteImageFiles(storageKeys: string[]) {
  const errors: unknown[] = [];

  for (const storageKey of storageKeys) {
    try {
      await unlink(getImagePath(storageKey));
    } catch (error: unknown) {
      if (error instanceof Error && "code" in error && error.code === "ENOENT") {
        continue;
      }
      errors.push(error);
    }
  }

  if (errors.length > 0) {
    console.error("Failed to remove image files:", new AggregateError(errors));
    throw new HttpError(500, "Deleted successfully, but some image files could not be removed");
  }
}
