/**
 * Extended Configuration for NestJS Authentication Service
 * 
 * This demonstrates how to extend the base config manager
 * with project-specific fields for an authentication service.
 */

import { z } from 'zod';
import { extendConfig, loadConfig } from '@u9urturk-org/type-safe-config-manager';

/**
 * Extended schema with authentication-specific fields
 */
export const AuthConfigSchema = extendConfig({
  // ========================================
  // JWT Configuration
  // ========================================
  JWT_SECRET: z.string()
    .min(32, 'JWT_SECRET must be at least 32 characters for security')
    .describe('Secret key for signing JWT tokens'),

  JWT_EXPIRY: z.string()
    .default('24h')
    .refine(
      (val) => /^\d+[smhd]$/.test(val),
      { message: 'JWT_EXPIRY must be in format: 30s, 15m, 24h, 7d' }
    )
    .describe('JWT token expiration time'),

  REFRESH_TOKEN_SECRET: z.string()
    .min(32, 'REFRESH_TOKEN_SECRET must be at least 32 characters')
    .describe('Secret key for refresh tokens'),

  REFRESH_TOKEN_EXPIRY: z.string()
    .default('7d')
    .refine(
      (val) => /^\d+[smhd]$/.test(val),
      { message: 'REFRESH_TOKEN_EXPIRY must be in format: 30s, 15m, 24h, 7d' }
    )
    .describe('Refresh token expiration time'),

  // ========================================
  // Database Configuration
  // ========================================
  DATABASE_URL: z.string()
    .url('DATABASE_URL must be a valid URL')
    .refine(
      (url) => url.startsWith('postgresql://'),
      { message: 'DATABASE_URL must be a PostgreSQL connection string' }
    )
    .describe('PostgreSQL database connection URL'),

  DATABASE_POOL_SIZE: z.string()
    .default('10')
    .transform(Number)
    .pipe(
      z.number()
        .int('POOL_SIZE must be an integer')
        .positive('POOL_SIZE must be positive')
        .max(100, 'POOL_SIZE cannot exceed 100')
    )
    .describe('Maximum number of database connections in the pool'),

  // ========================================
  // Redis Configuration (for session/cache)
  // ========================================
  REDIS_URL: z.string()
    .url('REDIS_URL must be a valid URL')
    .refine(
      (url) => url.startsWith('redis://'),
      { message: 'REDIS_URL must be a Redis connection string' }
    )
    .describe('Redis server connection URL'),

  REDIS_TTL_SECONDS: z.string()
    .default('3600')
    .transform(Number)
    .pipe(
      z.number()
        .int('TTL must be an integer')
        .positive('TTL must be positive')
        .max(86400, 'TTL cannot exceed 24 hours (86400 seconds)')
    )
    .describe('Redis cache time-to-live in seconds'),

  // ========================================
  // Security Configuration
  // ========================================
  BCRYPT_ROUNDS: z.string()
    .default('10')
    .transform(Number)
    .pipe(
      z.number()
        .int('BCRYPT_ROUNDS must be an integer')
        .min(8, 'BCRYPT_ROUNDS must be at least 8 for security')
        .max(15, 'BCRYPT_ROUNDS should not exceed 15 (performance)')
    )
    .describe('Number of bcrypt hashing rounds'),

  PASSWORD_MIN_LENGTH: z.string()
    .default('8')
    .transform(Number)
    .pipe(
      z.number()
        .int('PASSWORD_MIN_LENGTH must be an integer')
        .min(6, 'Minimum password length cannot be less than 6')
        .max(128, 'Minimum password length cannot exceed 128')
    )
    .describe('Minimum required password length'),

  // ========================================
  // Rate Limiting
  // ========================================
  RATE_LIMIT_MAX_REQUESTS: z.string()
    .default('100')
    .transform(Number)
    .pipe(
      z.number()
        .int('MAX_REQUESTS must be an integer')
        .positive('MAX_REQUESTS must be positive')
    )
    .describe('Maximum requests per time window'),

  RATE_LIMIT_WINDOW_MS: z.string()
    .default('60000')
    .transform(Number)
    .pipe(
      z.number()
        .int('WINDOW_MS must be an integer')
        .positive('WINDOW_MS must be positive')
    )
    .describe('Rate limit time window in milliseconds'),
});

/**
 * Load and validate the extended configuration
 * This will check all base fields (PORT, NODE_ENV, etc.) 
 * plus our custom authentication fields
 */
export const config = loadConfig(AuthConfigSchema);

/**
 * TypeScript type for our extended config
 * Auto-inferred from the schema - Single Source of Truth!
 */
export type AuthConfig = typeof config;

/**
 * Re-export the schema for testing purposes
 */
export { AuthConfigSchema as schema };
