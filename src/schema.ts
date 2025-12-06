import { z } from "zod";

/**
 * Application configuration schema with runtime validation
 * @description Validates all environment variables required for the application
 */
export const ConfigSchema = z.object({
  /**
   * Application port number
   * @default 3000
   * @range 1-65535
   */
  PORT: z
    .string()
    .default("3000")
    .transform(Number)
    .pipe(
      z.number().int().positive().min(1).max(65535, {
        message: "Port must be between 1 and 65535"
      })
    ),

  /**
   * Node environment
   * @default "development"
   */
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development")
    .describe("Application environment mode"),

  /**
   * Logging level
   * @default "info"
   */
  LOG_LEVEL: z
    .enum(["debug", "info", "warn", "error"])
    .default("info")
    .describe("Application logging verbosity level"),

  /**
   * API authentication key
   * @minLength 32
   */
  API_KEY: z
    .string()
    .trim()
    .min(32, {
      message: "API_KEY must be at least 32 characters long"
    })
    .describe("Secret API key for external service authentication")
});

/**
 * Inferred TypeScript type from ConfigSchema
 * @description Auto-generated type-safe configuration object
 */
export type Config = z.infer<typeof ConfigSchema>;