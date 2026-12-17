import nodemailer from "nodemailer";
import { env } from "../config/env.ts";
import { HttpError } from "../utils/http-error.ts";

export function ensureEmailConfigured() {
  if (!env.smtpUser?.trim() || !env.smtpPassword?.trim()) {
    throw new HttpError(503, "Email service is not configured");
  }
}

export async function sendPasswordResetEmail(email: string, resetUrl: string) {
  ensureEmailConfigured();

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: env.smtpUser,
      pass: env.smtpPassword
    }
  });

  await transporter.sendMail({
    from: env.smtpUser,
    to: email,
    subject: "Reset your TaskFlow password",
    text: `Use this link to reset your password. It expires in 15 minutes:\n\n${resetUrl}\n\nIf you did not request this, you can ignore this email.`
  });
}
