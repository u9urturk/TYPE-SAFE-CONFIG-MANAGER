/**
 * Security and utility helpers for configuration management
 */

/**
 * List of field name patterns that contain sensitive data
 */
const SENSITIVE_PATTERNS = [
  'PASSWORD',
  'SECRET',
  'KEY',
  'TOKEN',
  'PRIVATE',
  'CREDENTIAL',
  'AUTH',
  'WEBHOOK',
] as const;

/**
 * Check if a field name indicates sensitive data
 * 
 * @param fieldName - Name of the configuration field
 * @returns true if field is likely sensitive
 * 
 * @example
 * ```typescript
 * isSensitiveField('API_KEY');        // true
 * isSensitiveField('DATABASE_PASSWORD'); // true
 * isSensitiveField('PORT');           // false
 * isSensitiveField('NODE_ENV');       // false
 * ```
 */
export function isSensitiveField(fieldName: string): boolean {
  const upperField = fieldName.toUpperCase();
  return SENSITIVE_PATTERNS.some(pattern => upperField.includes(pattern));
}

/**
 * Mask a sensitive value for safe logging
 * 
 * @param value - Value to mask
 * @param visibleChars - Number of characters to show at start (default: 3)
 * @returns Masked string
 * 
 * @example
 * ```typescript
 * maskValue('my-secret-api-key-12345');
 * // Returns: 'my-***REDACTED***'
 * 
 * maskValue('password123', 0);
 * // Returns: '***REDACTED***'
 * ```
 */
export function maskValue(value: string, visibleChars: number = 3): string {
  if (value.length <= visibleChars) {
    return '***REDACTED***';
  }
  return `${value.substring(0, visibleChars)}***REDACTED***`;
}

/**
 * Safely log configuration object with sensitive fields masked
 * 
 * @description
 * Creates a copy of the config object with sensitive fields masked.
 * Useful for debugging and logging without exposing secrets.
 * 
 * @param config - Configuration object to log
 * @param options - Logging options
 * @returns Sanitized config object (safe to log)
 * 
 * @example
 * ```typescript
 * import { config, safeLogConfig } from '@u9urturk-org/type-safe-config-manager';
 * 
 * // Safe logging
 * console.log('Config:', safeLogConfig(config));
 * // Output: { PORT: 3000, API_KEY: '***REDACTED***', ... }
 * 
 * // Show first 5 chars
 * console.log(safeLogConfig(config, { visibleChars: 5 }));
 * // Output: { API_KEY: 'test-***REDACTED***' }
 * ```
 */
export function safeLogConfig<T extends Record<string, any>>(
  config: T,
  options: {
    /**
     * Number of characters to show from sensitive values
     * @default 0
     */
    visibleChars?: number;
    /**
     * Additional field names to treat as sensitive
     */
    additionalSensitiveFields?: string[];
    /**
     * Whether to output to console automatically
     * @default false
     */
    autoLog?: boolean;
  } = {}
): T {
  const { 
    visibleChars = 0, 
    additionalSensitiveFields = [],
    autoLog = false 
  } = options;

  const safe = { ...config } as T;
  
  for (const key in safe) {
    const isAdditionalSensitive = additionalSensitiveFields.includes(key);
    
    if (isSensitiveField(key) || isAdditionalSensitive) {
      const value = safe[key];
      if (typeof value === 'string') {
        safe[key] = maskValue(value, visibleChars) as T[Extract<keyof T, string>];
      } else {
        safe[key] = '***REDACTED***' as T[Extract<keyof T, string>];
      }
    }
  }

  if (autoLog) {
    console.log('🔒 Safe Config:', safe);
  }

  return safe;
}

/**
 * Extract only non-sensitive fields from config
 * 
 * @description
 * Returns a new object containing only public (non-sensitive) fields.
 * Useful for API responses or client-side config.
 * 
 * @param config - Configuration object
 * @param options - Filtering options
 * @returns Object with only non-sensitive fields
 * 
 * @example
 * ```typescript
 * import { config, getPublicConfig } from '@u9urturk-org/type-safe-config-manager';
 * 
 * // API endpoint
 * app.get('/config', (req, res) => {
 *   res.json(getPublicConfig(config));
 *   // Only returns: { PORT: 3000, NODE_ENV: 'production', LOG_LEVEL: 'info' }
 *   // Excludes: API_KEY and other sensitive fields
 * });
 * ```
 */
export function getPublicConfig<T extends Record<string, any>>(
  config: T,
  options: {
    /**
     * Additional fields to include even if they seem sensitive
     */
    includeFields?: string[];
    /**
     * Additional fields to exclude
     */
    excludeFields?: string[];
  } = {}
): Partial<T> {
  const { includeFields = [], excludeFields = [] } = options;
  
  const publicConfig: Partial<T> = {};
  
  for (const key in config) {
    const shouldExclude = excludeFields.includes(key);
    const shouldInclude = includeFields.includes(key);
    const isSensitive = isSensitiveField(key);
    
    if (!shouldExclude && (!isSensitive || shouldInclude)) {
      publicConfig[key] = config[key];
    }
  }
  
  return publicConfig;
}

/**
 * Validate that required environment variables are set before app starts
 * 
 * @description
 * Checks if all required env vars are present. Useful for custom validation.
 * 
 * @param requiredVars - Array of required variable names
 * @throws Error if any required variable is missing
 * 
 * @example
 * ```typescript
 * import { assertRequiredVars } from '@u9urturk-org/type-safe-config-manager';
 * 
 * // Before loading config
 * assertRequiredVars(['DATABASE_URL', 'REDIS_URL']);
 * // Throws if missing
 * ```
 */
export function assertRequiredVars(requiredVars: string[]): void {
  const missing: string[] = [];
  
  for (const varName of requiredVars) {
    if (!process.env[varName]) {
      missing.push(varName);
    }
  }
  
  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables:\n` +
      missing.map(v => `  - ${v}`).join('\n') +
      `\n\n💡 Set these variables in your .env file or environment.`
    );
  }
}
