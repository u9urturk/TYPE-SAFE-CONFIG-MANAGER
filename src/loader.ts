import { ConfigSchema } from "./schema.js";
import type { z } from "zod";

/**
 * ANSI color codes for terminal output
 */
const colors = {
  reset: "\x1b[0m",
  red: "\x1b[31m",
  yellow: "\x1b[33m",
  blue: "\x1b[36m",
  gray: "\x1b[90m",
} as const;

/**
 * Format Zod validation errors into human-readable messages
 */
function formatValidationErrors(issues: Array<{ path: PropertyKey[]; message: string }>): string {
  return issues
    .map((err) => {
      const field = err.path.join(".");
      return `  ${colors.red}✗${colors.reset} ${colors.yellow}${field}${colors.reset}: ${err.message}`;
    })
    .join("\n");
}

/**
 * Check for missing required environment variables
 */
function checkMissingVariables(): string[] {
  const required = ["API_KEY"] as const;
  const missing: string[] = [];

  for (const key of required) {
    if (!process.env[key]) {
      missing.push(key);
    }
  }

  return missing;
}

/**
 * Load and validate application configuration from environment variables
 * @param schema - Optional custom Zod schema (defaults to ConfigSchema)
 * @throws {Error} If validation fails in production mode
 * @returns {Readonly<Config>} Validated and type-safe configuration object
 * 
 * @example
 * ```typescript
 * // Use default schema
 * const config = loadConfig();
 * 
 * // Use custom schema
 * import { extendConfig } from '@u9urturk-org/type-safe-config-manager';
 * const customSchema = extendConfig({ DATABASE_URL: z.string().url() });
 * const config = loadConfig(customSchema);
 * ```
 */
export function loadConfig<T extends typeof ConfigSchema = typeof ConfigSchema>(
  schema: T = ConfigSchema as T
): Readonly<z.infer<T>> {
  // Check for missing required variables
  const missing = checkMissingVariables();
  if (missing.length > 0) {
    console.error(`${colors.red}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`);
    console.error(`${colors.red}✗ Configuration Error${colors.reset}`);
    console.error(`${colors.red}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}\n`);
    console.error(`${colors.yellow}Missing required environment variables:${colors.reset}`);
    missing.forEach((key) => {
      console.error(`  ${colors.red}✗${colors.reset} ${colors.yellow}${key}${colors.reset}`);
    });
    console.error(`\n${colors.gray}💡 Tip: Create a .env file with required variables${colors.reset}`);
    console.error(`${colors.red}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}\n`);
    process.exit(1);
  }

  // Parse and validate configuration
  const parsed = schema.safeParse(process.env);

  if (!parsed.success) {
    console.error(`${colors.red}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`);
    console.error(`${colors.red}✗ Configuration Validation Failed${colors.reset}`);
    console.error(`${colors.red}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}\n`);
    console.error(formatValidationErrors(parsed.error.issues));
    console.error(`\n${colors.gray}Environment: ${process.env["NODE_ENV"] || "development"}${colors.reset}`);
    console.error(`${colors.red}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}\n`);

    // Fail fast in production, detailed error in development
    if (process.env["NODE_ENV"] === "production") {
      console.error(`${colors.red}Application cannot start with invalid configuration${colors.reset}\n`);
    } else {
      console.error(`${colors.yellow}Full error details:${colors.reset}`);
      console.error(colors.gray + JSON.stringify(parsed.error.format(), null, 2) + colors.reset);
      console.error();
    }

    process.exit(1);
  }

  // Success message in development
  if (process.env["NODE_ENV"] !== "production") {
    console.log(`${colors.blue}✓ Configuration loaded successfully${colors.reset}`);
    console.log(`${colors.gray}  PORT: ${parsed.data.PORT}${colors.reset}`);
    console.log(`${colors.gray}  NODE_ENV: ${parsed.data.NODE_ENV}${colors.reset}`);
    console.log(`${colors.gray}  LOG_LEVEL: ${parsed.data.LOG_LEVEL}${colors.reset}\n`);
  }

  // Return immutable config object
  return Object.freeze(parsed.data);
}