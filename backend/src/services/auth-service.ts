import bcrypt from "bcrypt";
import { Prisma } from "../generated/prisma/client.ts";
import { userRepository } from "../repositories/user-repository.ts";
import { HttpError } from "../utils/http-error.ts";
import type { RegisterInput } from "../validators/auth-validator.ts";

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
