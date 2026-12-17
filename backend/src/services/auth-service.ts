import bcrypt from "bcrypt";
import { createHash, randomBytes } from "node:crypto";
import jwt from "jsonwebtoken";
import { env } from "../config/env.ts";
import { Prisma } from "../generated/prisma/client.ts";
import { userRepository } from "../repositories/user-repository.ts";
import { HttpError } from "../utils/http-error.ts";
import type { LoginInput, RegisterInput } from "../validators/auth-validator.ts";
import { ensureEmailConfigured, sendPasswordResetEmail } from "./email-service.ts";

export async function registerUser(input: RegisterInput) {
  const passwordHash = await bcrypt.hash(input.password, 12);

  try {
    return await userRepository.create({
      name: input.name,
      email: input.email,
      passwordHash
    });
  } catch (error: unknown) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002" &&
      await userRepository.findIdByEmail(input.email)
    ) {
      throw new HttpError(409, "Email is already registered");
    }

    throw error;
  }
}

export async function loginUser(input: LoginInput) {
  const user = await userRepository.findForLogin(input.email);

  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
    throw new HttpError(401, "Invalid email or password");
  }

  const token = jwt.sign({}, env.jwtSecret, {
    algorithm: "HS256",
    subject: user.id,
    expiresIn: "1h"
  });

  return {
    token,
    user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt }
  };
}

export async function changePassword(userId: string, currentPassword: string, newPassword: string) {
  const user = await userRepository.findPasswordById(userId);
  if (!user) {
    throw new HttpError(401, "Authentication required");
  }

  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
    throw new HttpError(400, "Current password is incorrect");
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);
  const result = await userRepository.changePassword(userId, user.passwordHash, passwordHash);
  if (result.count === 0) {
    throw new HttpError(409, "Password changed elsewhere. Please try again");
  }
}

export async function createPasswordResetToken(userId: string) {
  const token = randomBytes(32).toString("hex");
  const tokenHash = hashResetToken(token);
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

  await userRepository.saveResetToken(userId, tokenHash, expiresAt);
  return token;
}

export async function requestPasswordReset(email: string) {
  ensureEmailConfigured();
  const user = await userRepository.findIdByEmail(email);

  if (user) {
    const token = await createPasswordResetToken(user.id);
    const resetUrl = new URL(env.resetPasswordUrl);
    resetUrl.searchParams.set("token", token);
    await sendPasswordResetEmail(email, resetUrl.toString());
  }
}

export async function resetPassword(token: string, password: string) {
  const tokenHash = hashResetToken(token);
  const user = await userRepository.findValidResetToken(tokenHash);
  if (!user) {
    throw new HttpError(400, "Invalid or expired reset link");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const result = await userRepository.resetPassword(tokenHash, passwordHash);

  if (result.count === 0) {
    throw new HttpError(400, "Invalid or expired reset link");
  }
}

function hashResetToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}
