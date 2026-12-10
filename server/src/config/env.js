import dotenv from "dotenv";
import { z } from "zod";
import { DURATION_PATTERN, durationToMs } from "../utils/duration.js";

dotenv.config({ quiet: true });

const duration = z
  .string()
  .regex(DURATION_PATTERN, "Use a duration like 30s, 15m, 1h, 7d");

// default() must come BEFORE transform(), otherwise Zod returns the string "false"
// (which is truthy!) when the variable is missing.
const booleanString = z
  .enum(["true", "false"])
  .default("false")
  .transform((value) => value === "true");

const envSchema = z
  .object({
    NODE_ENV: z
      .enum(["development", "production", "test"])
      .default("development"),
    PORT: z.coerce.number().int().positive().default(5000),
    MONGODB_URI: z.string().min(1, "MONGODB_URI is required"),
    CLIENT_URL: z.url().default("http://localhost:5173"),
    JWT_ACCESS_SECRET: z
      .string()
      .min(16, "JWT_ACCESS_SECRET must be at least 16 characters"),
    JWT_REFRESH_SECRET: z
      .string()
      .min(16, "JWT_REFRESH_SECRET must be at least 16 characters"),
    JWT_ACCESS_EXPIRES_IN: duration.default("15m"),
    JWT_REFRESH_EXPIRES_IN: duration.default("7d"),
    COOKIE_SECURE: booleanString,
  })
  .refine((e) => e.NODE_ENV !== "production" || e.COOKIE_SECURE, {
    message: 'COOKIE_SECURE must be "true" in production',
    path: ["COOKIE_SECURE"],
  })
  .refine((e) => e.JWT_ACCESS_SECRET !== e.JWT_REFRESH_SECRET, {
    message: "JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be different",
    path: ["JWT_REFRESH_SECRET"],
  })
  .transform((e) => ({
    ...e,
    JWT_ACCESS_TTL_MS: durationToMs(e.JWT_ACCESS_EXPIRES_IN),
    JWT_REFRESH_TTL_MS: durationToMs(e.JWT_REFRESH_EXPIRES_IN),
  }));

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error(
    "❌ Invalid environment variables:",
    z.flattenError(parsed.error).fieldErrors,
  );
  process.exit(1);
}

export const env = parsed.data;
