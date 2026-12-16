import "dotenv/config";

const portValue = process.env.PORT ?? "3000";
const port = Number(portValue);
const databaseUrl = process.env.DATABASE_URL;
const jwtSecret = process.env.JWT_SECRET;
const frontendOrigin = process.env.FRONTEND_ORIGIN ?? "http://localhost:4200";

if (!/^\d+$/.test(portValue) || !Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535");
}

if (!databaseUrl?.trim()) {
  throw new Error("DATABASE_URL must be set");
}

if (!jwtSecret?.trim() || Buffer.byteLength(jwtSecret, "utf8") < 32) {
  throw new Error("JWT_SECRET must be at least 32 UTF-8 bytes");
}

export const env = { port, databaseUrl, jwtSecret, frontendOrigin };
