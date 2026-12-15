import { prisma } from "../config/prisma.ts";

type CreateUserData = {
  name: string;
  email: string;
  passwordHash: string;
};

export const userRepository = {
  create(data: CreateUserData) {
    return prisma.user.create({
      data,
      select: { id: true, name: true, email: true, createdAt: true }
    });
  },

  findIdByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
      select: { id: true }
    });
  },

  findForLogin(email: string) {
    return prisma.user.findUnique({
      where: { email },
      select: { id: true, name: true, email: true, createdAt: true, passwordHash: true }
    });
  },

  findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      select: { id: true, name: true, email: true, createdAt: true }
    });
  }
};
