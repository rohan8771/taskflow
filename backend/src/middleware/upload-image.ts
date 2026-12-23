import type { RequestHandler } from "express";
import multer from "multer";
import { HttpError } from "../utils/http-error.ts";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 1, fields: 0, parts: 2 }
}).single("image");

export const uploadImageFile: RequestHandler = (request, response, next) => {
  if (!request.is("multipart/form-data")) {
    next(new HttpError(400, "Expected a multipart image upload"));
    return;
  }
  upload(request, response, (error: unknown) => {
    if (error instanceof multer.MulterError) {
      next(new HttpError(error.code === "LIMIT_FILE_SIZE" ? 413 : 400, error.message));
      return;
    }
    next(error);
  });
};
