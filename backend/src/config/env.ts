import "dotenv/config";

const portValue = process.env.PORT ?? "3000";
const port = Number(portValue);
const databaseUrl = process.env.DATABASE_URL;

if (!/^\d+$/.test(portValue) || !Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535");
}

if (!databaseUrl?.trim()) {
  throw new Error("DATABASE_URL must be set");
}

export const env = { port, databaseUrl };
