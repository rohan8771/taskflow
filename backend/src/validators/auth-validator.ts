import { z } from "zod";
import { validateBody } from "../middleware/validate-body.ts";

const registerSchema = z.strictObject({
  name: z.string().trim().min(1, "Name is required").max(100, "Name must be at most 100 characters"),
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(255),
  password: z.string()
    .min(8, "Password must be at least 8 characters")
    .refine((value) => Buffer.byteLength(value, "utf8") <= 72, "Password must be at most 72 UTF-8 bytes")
});

const loginSchema = registerSchema.pick({ email: true, password: true });
const forgotPasswordSchema = registerSchema.pick({ email: true });

const resetPasswordSchema = z.strictObject({
  token: z.string().regex(/^[0-9a-f]{64}$/, "Invalid reset token"),
  password: registerSchema.shape.password
});

const changePasswordSchema = z.strictObject({
  currentPassword: registerSchema.shape.password,
  newPassword: registerSchema.shape.password
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export const validateRegistration = validateBody(registerSchema);
export const validateLogin = validateBody(loginSchema);
export const validateForgotPassword = validateBody(forgotPasswordSchema);
export const validateResetPassword = validateBody(resetPasswordSchema);
export const validateChangePassword = validateBody(changePasswordSchema);
