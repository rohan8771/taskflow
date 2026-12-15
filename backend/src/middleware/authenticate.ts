import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { env } from "../config/env.ts";
import { userRepository } from "../repositories/user-repository.ts";
import { HttpError } from "../utils/http-error.ts";

export const authenticate: RequestHandler = async (request, _response, next) => {
  const token = /^Bearer\s+(\S+)$/i.exec(request.header("authorization") ?? "")?.[1];

  if (!token) {
    throw new HttpError(401, "Authentication required");
  }

  let payload: string | jwt.JwtPayload;
  try {
    payload = jwt.verify(token, env.jwtSecret, { algorithms: ["HS256"] });
  } catch (error: unknown) {
    if (error instanceof jwt.JsonWebTokenError) {
      throw new HttpError(401, "Invalid or expired token");
    }
    throw error;
  }

  if (
    typeof payload === "string" ||
    typeof payload.sub !== "string" ||
    !z.string().uuid().safeParse(payload.sub).success ||
    typeof payload.exp !== "number"
  ) {
    throw new HttpError(401, "Invalid or expired token");
  }

  const user = await userRepository.findById(payload.sub);
  if (!user) {
    throw new HttpError(401, "Invalid or expired token");
  }

  request.user = user;
  next();
};
