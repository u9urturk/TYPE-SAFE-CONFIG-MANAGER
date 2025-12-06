import { z, type ZodRawShape } from 'zod';
import { ConfigSchema } from './schema.js';

/**
 * Options for extending config schema
 */
export interface ExtendConfigOptions {
  /**
   * Allow overriding base schema fields
   * @default false
   * @warning Overriding base fields can break type safety. Use with caution.
   */
  allowOverride?: boolean;
}

/**
 * Extend the base configuration schema with custom fields
 * 
 * @description
 * Creates a new configuration schema by merging base fields with custom fields.
 * By default, prevents overriding base schema fields for safety.
 * 
 * @example
 * ```typescript
 * import { extendConfig, baseSchema } from '@u9urturk-org/type-safe-config-manager';
 * import { z } from 'zod';
 * 
 * // Extend with database config
 * const schema = extendConfig({
 *   DATABASE_URL: z.string().url(),
 *   REDIS_URL: z.string().url().optional(),
 * });
 * 
 * export const config = loadConfig(schema);
 * export type Config = z.infer<typeof schema>;
 * ```
 * 
 * @example
 * ```typescript
 * // E-commerce project
 * const schema = extendConfig({
 *   // Database
 *   DATABASE_URL: z.string().url(),
 *   DATABASE_POOL_SIZE: z.string().transform(Number).default("10"),
 *   
 *   // Payment
 *   STRIPE_SECRET_KEY: z.string().min(32),
 *   STRIPE_WEBHOOK_SECRET: z.string().min(32),
 *   
 *   // Cache
 *   REDIS_URL: z.string().url(),
 * });
 * ```
 * 
 * @param customFields - Zod schema object with custom fields
 * @param options - Configuration options
 * @returns Extended Zod schema
 * @throws Error if trying to override base fields without explicit permission
 */
export function extendConfig<T extends ZodRawShape>(
  customFields: T,
  options: ExtendConfigOptions = {}
) {
  const { allowOverride = false } = options;

  // Security check: prevent accidental override of base fields
  if (!allowOverride) {
    const baseFieldNames = Object.keys(ConfigSchema.shape);
    const customFieldNames = Object.keys(customFields);
    
    const conflicts = baseFieldNames.filter(field => customFieldNames.includes(field));
    
    if (conflicts.length > 0) {
      throw new Error(
        `❌ Cannot override base configuration fields: ${conflicts.join(', ')}\n\n` +
        `Base fields are protected by default for safety.\n` +
        `If you really need to override them, use:\n` +
        `  extendConfig(customFields, { allowOverride: true })\n\n` +
        `⚠️  Warning: Overriding base fields can break type safety and helper functions.`
      );
    }
  }

  // Merge schemas
  const customSchema = z.object(customFields);
  return ConfigSchema.merge(customSchema);
}

/**
 * Export base schema for reference
 * @description Use this to see available base fields or for manual extension
 */
export { ConfigSchema as baseSchema } from './schema.js';

/**
 * Get list of base configuration field names
 * @returns Array of base field names
 * @example
 * ```typescript
 * import { getBaseFields } from '@u9urturk-org/type-safe-config-manager';
 * 
 * const baseFields = getBaseFields();
 * console.log(baseFields); // ['PORT', 'NODE_ENV', 'LOG_LEVEL', 'API_KEY']
 * ```
 */
export function getBaseFields(): string[] {
  return Object.keys(ConfigSchema.shape);
}
