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

  findPasswordById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      select: { passwordHash: true }
    });
  },

  changePassword(id: string, currentPasswordHash: string, passwordHash: string) {
    return prisma.user.updateMany({
      where: { id, passwordHash: currentPasswordHash },
      data: { passwordHash, resetTokenHash: null, resetTokenExpiresAt: null }
    });
  },

  saveResetToken(id: string, resetTokenHash: string, resetTokenExpiresAt: Date) {
    return prisma.user.update({
      where: { id },
      data: { resetTokenHash, resetTokenExpiresAt },
      select: { id: true }
    });
  },

  findValidResetToken(resetTokenHash: string) {
    return prisma.user.findFirst({
      where: {
        resetTokenHash,
        resetTokenExpiresAt: { gt: new Date() }
      },
      select: { id: true }
    });
  },

  resetPassword(resetTokenHash: string, passwordHash: string) {
    return prisma.user.updateMany({
      where: {
        resetTokenHash,
        resetTokenExpiresAt: { gt: new Date() }
      },
      data: {
        passwordHash,
        resetTokenHash: null,
        resetTokenExpiresAt: null
      }
    });
  },

  findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      select: { id: true, name: true, email: true, createdAt: true }
    });
  }
};
