import { loadConfig } from "./loader.js";
import type { Config } from "./schema.js";

/**
 * Validated and immutable application configuration
 * @description Singleton configuration object loaded once at application startup
 * @example
 * ```typescript
 * import { config } from 'config-manager';
 * 
 * console.log(config.PORT);        // 3000
 * console.log(config.NODE_ENV);    // 'development'
 * console.log(config.API_KEY);     // 'your-secret-key...'
 * ```
 */
export const config = loadConfig();

/**
 * TypeScript type for configuration object
 * @description Auto-inferred from Zod schema - Single Source of Truth
 */
export type { Config };

// Export extend utilities
export { 
  extendConfig, 
  baseSchema, 
  getBaseFields,
  type ExtendConfigOptions 
} from './extend.js';

// Export security helpers
export {
  safeLogConfig,
  getPublicConfig,
  isSensitiveField,
  maskValue,
  assertRequiredVars
} from './helpers.js';

// Export loader for custom schemas
export { loadConfig } from './loader.js';

/**
 * Check if application is running in production environment
 * @returns {boolean} True if NODE_ENV is 'production'
 * @example
 * ```typescript
 * if (isProduction()) {
 *   // Enable production optimizations
 * }
 * ```
 */
export function isProduction(): boolean {
  return config.NODE_ENV === "production";
}

/**
 * Check if application is running in development environment
 * @returns {boolean} True if NODE_ENV is 'development'
 * @example
 * ```typescript
 * if (isDevelopment()) {
 *   // Enable debug logging
 * }
 * ```
 */
export function isDevelopment(): boolean {
  return config.NODE_ENV === "development";
}

/**
 * Check if application is running in test environment
 * @returns {boolean} True if NODE_ENV is 'test'
 * @example
 * ```typescript
 * if (isTest()) {
 *   // Use test database
 * }
 * ```
 */
export function isTest(): boolean {
  return config.NODE_ENV === "test";
}

/**
 * Get application port number
 * @returns {number} Port number (1-65535)
 * @example
 * ```typescript
 * const port = getPort();
 * app.listen(port);
 * ```
 */
export function getPort(): number {
  return config.PORT;
}

/**
 * Get application log level
 * @returns {string} Log level ('debug' | 'info' | 'warn' | 'error')
 * @example
 * ```typescript
 * const logLevel = getLogLevel();
 * logger.level = logLevel;
 * ```
 */
export function getLogLevel(): Config["LOG_LEVEL"] {
  return config.LOG_LEVEL;
}

/**
 * Get API authentication key
 * @returns {string} API key (minimum 32 characters)
 * @example
 * ```typescript
 * const apiKey = getApiKey();
 * axios.defaults.headers.common['X-API-Key'] = apiKey;
 * ```
 */
export function getApiKey(): string {
  return config.API_KEY;
}