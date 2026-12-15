import type { RequestHandler } from "express";
import { registerUser } from "../services/auth-service.ts";
import type { RegisterInput } from "../validators/auth-validator.ts";

export const register: RequestHandler<Record<string, string>, unknown, RegisterInput> = async (request, response) => {
  const user = await registerUser(request.body);

  response.status(201).json({
    success: true,
    message: "Registration successful",
    data: { user }
  });
};
