import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { env } from "../config/env.ts";
import { Prisma } from "../generated/prisma/client.ts";
import { userRepository } from "../repositories/user-repository.ts";
import { HttpError } from "../utils/http-error.ts";
import type { LoginInput, RegisterInput } from "../validators/auth-validator.ts";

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
