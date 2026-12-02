import dotenv from "dotenv";

dotenv.config();

const requireEnv = (key: string): string => {
  const value = process.env[key];
  if (!value || value.trim() === "") {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value.trim();
};

export const env = {
  PORT: Number(process.env.PORT) || 5000,
  NODE_ENV: process.env.NODE_ENV || "development",
  get DATABASE_URL(): string {
    return requireEnv("DATABASE_URL");
  },
  get JWT_SECRET(): string {
    return requireEnv("JWT_SECRET");
  },
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
};
