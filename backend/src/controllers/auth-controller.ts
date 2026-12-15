import type { RequestHandler } from "express";
import { loginUser, registerUser } from "../services/auth-service.ts";
import type { LoginInput, RegisterInput } from "../validators/auth-validator.ts";

export const register: RequestHandler<Record<string, string>, unknown, RegisterInput> = async (request, response) => {
  const user = await registerUser(request.body);

  response.status(201).json({
    success: true,
    message: "Registration successful",
    data: { user }
  });
};

export const login: RequestHandler<Record<string, string>, unknown, LoginInput> = async (request, response) => {
  const data = await loginUser(request.body);

  response.status(200).json({
    success: true,
    message: "Login successful",
    data
  });
};
