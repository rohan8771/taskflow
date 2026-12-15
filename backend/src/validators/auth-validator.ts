import type { RequestHandler } from "express";
import { z } from "zod";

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

function validateBody(schema: z.ZodType): RequestHandler {
  return (request, response, next) => {
    const result = schema.safeParse(request.body);

    if (!result.success) {
      response.status(400).json({
        success: false,
        message: "Validation failed",
        errors: result.error.issues.map((issue) => ({
          field: issue.path.map(String).join(".") || "body",
          message: issue.message
        }))
      });
      return;
    }

    request.body = result.data;
    next();
  };
}

export const validateRegistration = validateBody(registerSchema);
export const validateLogin = validateBody(loginSchema);
