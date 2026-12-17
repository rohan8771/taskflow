import "dotenv/config";

const portValue = process.env.PORT ?? "3000";
const port = Number(portValue);
const databaseUrl = process.env.DATABASE_URL;
const jwtSecret = process.env.JWT_SECRET;
const smtpUser = process.env.SMTP_USER;
const smtpPassword = process.env.SMTP_PASSWORD;
const resetPasswordUrl = process.env.RESET_PASSWORD_URL ?? "http://localhost:4200/reset-password";
const frontendOrigins = (process.env.FRONTEND_ORIGIN ?? "http://localhost:4200")
  .split(",")
  .map((origin) => origin.trim());

if (!/^\d+$/.test(portValue) || !Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535");
}

if (!databaseUrl?.trim()) {
  throw new Error("DATABASE_URL must be set");
}

if (!jwtSecret?.trim() || Buffer.byteLength(jwtSecret, "utf8") < 32) {
  throw new Error("JWT_SECRET must be at least 32 UTF-8 bytes");
}

if (frontendOrigins.some((origin) => !origin)) {
  throw new Error("FRONTEND_ORIGIN must contain non-empty origins");
}

export const env = { port, databaseUrl, jwtSecret, frontendOrigins, smtpUser, smtpPassword, resetPasswordUrl };
