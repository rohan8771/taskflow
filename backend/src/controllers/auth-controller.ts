import type { RequestHandler } from "express";
import { changePassword, loginUser, registerUser, requestPasswordReset, resetPassword } from "../services/auth-service.ts";
import type { ChangePasswordInput, ForgotPasswordInput, LoginInput, RegisterInput, ResetPasswordInput } from "../validators/auth-validator.ts";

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

export const reset: RequestHandler<Record<string, string>, unknown, ResetPasswordInput> = async (request, response) => {
  await resetPassword(request.body.token, request.body.password);

  response.status(200).json({
    success: true,
    message: "Password reset successful",
    data: {}
  });
};

export const forgotPassword: RequestHandler<Record<string, string>, unknown, ForgotPasswordInput> = async (request, response) => {
  await requestPasswordReset(request.body.email);

  response.status(200).json({
    success: true,
    message: "If an account exists for this email, a reset link has been sent",
    data: {}
  });
};

export const change: RequestHandler<Record<string, string>, unknown, ChangePasswordInput> = async (request, response) => {
  if (!request.user) {
    throw new Error("Authenticated user is missing");
  }

  await changePassword(request.user.id, request.body.currentPassword, request.body.newPassword);
  response.status(200).json({
    success: true,
    message: "Password changed successfully",
    data: {}
  });
};

export const getCurrentUser: RequestHandler = (request, response) => {
  if (!request.user) {
    throw new Error("Authenticated user is missing");
  }

  response.status(200).json({
    success: true,
    message: "User retrieved successfully",
    data: { user: request.user }
  });
};
