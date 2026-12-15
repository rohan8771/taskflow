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

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

export const validateRegistration = validateBody(registerSchema);
export const validateLogin = validateBody(loginSchema);
