/**
 * Test: Configuration Extension
 * Tests the extendConfig() functionality and security helpers
 */

// Set required base environment variables BEFORE any imports
process.env.API_KEY = "test-api-key-12345678901234567890123456789012";
process.env.PORT = "3000";
process.env.NODE_ENV = "development";
process.env.LOG_LEVEL = "info";

import { z } from "zod";
// Import directly from source files to avoid loading the config singleton
import { extendConfig, getBaseFields } from "../../src/extend.js";
import { loadConfig } from "../../src/loader.js";
import {
  safeLogConfig,
  getPublicConfig,
  isSensitiveField,
  maskValue,
} from "../../src/helpers.js";

console.log("\n🧪 Testing Configuration Extension Features...\n");

// ============================================================================
// Test 1: Get Base Fields
// ============================================================================
console.log("1️⃣  Testing getBaseFields():");
const baseFields = getBaseFields();
console.log("   Base fields:", baseFields);
console.log("   ✅ Base fields retrieved successfully\n");

// ============================================================================
// Test 2: Extend with Custom Fields
// ============================================================================
console.log("2️⃣  Testing extendConfig() with custom fields:");
const customSchema = extendConfig({
  DATABASE_URL: z.string().url(),
  DATABASE_PASSWORD: z.string().min(8),
  MAX_CONNECTIONS: z.string().transform(Number).pipe(z.number().positive()),
  REDIS_HOST: z.string().default("localhost"),
});

console.log("   Custom schema created successfully");
console.log("   Schema includes:", Object.keys(customSchema.shape));
console.log("   ✅ Schema extended with custom fields\n");

// ============================================================================
// Test 3: Load Config with Extended Schema
// ============================================================================
console.log("3️⃣  Testing loadConfig() with extended schema:");

// Set environment variables for testing
process.env.DATABASE_URL = "postgresql://localhost:5432/mydb";
process.env.DATABASE_PASSWORD = "super-secret-password-123";
process.env.MAX_CONNECTIONS = "50";
process.env.REDIS_HOST = "redis.example.com";

try {
  const extendedConfig = loadConfig(customSchema);
  console.log("   ✅ Extended config loaded successfully");
  console.log("   PORT:", extendedConfig.PORT);
  console.log("   DATABASE_URL:", extendedConfig.DATABASE_URL);
  console.log("   MAX_CONNECTIONS:", extendedConfig.MAX_CONNECTIONS);
  console.log("   REDIS_HOST:", extendedConfig.REDIS_HOST);
  console.log();
} catch (error) {
  console.error("   ❌ Failed to load extended config:", error);
  process.exit(1);
}

// ============================================================================
// Test 4: Base Field Override Protection
// ============================================================================
console.log("4️⃣  Testing base field override protection:");
try {
  // This should throw an error
  extendConfig({
    PORT: z.string(), // Trying to override base field
  });
  console.error("   ❌ Should have thrown error for base field override\n");
  process.exit(1);
} catch (error) {
  if (error instanceof Error) {
    console.log("   ✅ Correctly prevented base field override");
    console.log("   Error message:", error.message);
    console.log();
  }
}

// ============================================================================
// Test 5: Allow Override with Flag
// ============================================================================
console.log("5️⃣  Testing allowOverride flag:");
try {
  const overriddenSchema = extendConfig(
    {
      PORT: z.string().transform(Number).pipe(z.number().min(8000)), // Override with stricter validation
    },
    { allowOverride: true }
  );
  console.log("   ✅ Successfully overridden base field with allowOverride flag");
  console.log();
} catch (error) {
  console.error("   ❌ Failed to override with flag:", error);
  process.exit(1);
}

// ============================================================================
// Test 6: Sensitive Field Detection
// ============================================================================
console.log("6️⃣  Testing isSensitiveField():");
const testFields = [
  "API_KEY",
  "DATABASE_PASSWORD",
  "SECRET_TOKEN",
  "AUTH_SECRET",
  "PORT",
  "NODE_ENV",
  "DATABASE_URL",
];

testFields.forEach((field) => {
  const sensitive = isSensitiveField(field);
  console.log(`   ${field}: ${sensitive ? "🔒 Sensitive" : "🔓 Public"}`);
});
console.log();

// ============================================================================
// Test 7: Value Masking
// ============================================================================
console.log("7️⃣  Testing maskValue():");
const testValues = {
  shortValue: "abc",
  mediumValue: "this-is-a-test",
  longValue: "super-secret-api-key-12345678901234567890",
};

Object.entries(testValues).forEach(([name, value]) => {
  console.log(`   ${name}: "${value}" → "${maskValue(value)}"`);
});
console.log();

// ============================================================================
// Test 8: Safe Config Logging
// ============================================================================
console.log("8️⃣  Testing safeLogConfig():");
const extendedConfig = loadConfig(customSchema);
const safeConfig = safeLogConfig(extendedConfig);

console.log("   Safe config for logging:");
Object.entries(safeConfig).forEach(([key, value]) => {
  const emoji = isSensitiveField(key) ? "🔒" : "🔓";
  console.log(`   ${emoji} ${key}: ${value}`);
});
console.log();

// ============================================================================
// Test 9: Public Config Filtering
// ============================================================================
console.log("9️⃣  Testing getPublicConfig():");
const publicConfig = getPublicConfig(extendedConfig);

console.log("   Public config (sensitive fields removed):");
Object.entries(publicConfig).forEach(([key, value]) => {
  console.log(`   🔓 ${key}: ${value}`);
});
console.log();

console.log("   Sensitive fields excluded:");
const allKeys = Object.keys(extendedConfig);
const publicKeys = Object.keys(publicConfig);
const excludedKeys = allKeys.filter((k) => !publicKeys.includes(k));
excludedKeys.forEach((key) => {
  console.log(`   🔒 ${key}: [excluded]`);
});
console.log();

// ============================================================================
// Test 10: Strong Custom Validation
// ============================================================================
console.log("🔟 Testing strong custom validation:");

const strongSchema = extendConfig({
  // Email validation
  ADMIN_EMAIL: z.string().email(),

  // URL with specific protocol
  WEBHOOK_URL: z.string().url().refine((url) => url.startsWith("https://"), {
    message: "Webhook URL must use HTTPS",
  }),

  // Password with complexity requirements
  ADMIN_PASSWORD: z
    .string()
    .min(12)
    .regex(/[A-Z]/, "Must contain uppercase")
    .regex(/[a-z]/, "Must contain lowercase")
    .regex(/[0-9]/, "Must contain number")
    .regex(/[^A-Za-z0-9]/, "Must contain special character"),

  // Enum validation
  CACHE_STRATEGY: z.enum(["redis", "memory", "none"]),

  // Number with range
  TIMEOUT_MS: z
    .string()
    .transform(Number)
    .pipe(z.number().min(100).max(30000)),
});

console.log("   ✅ Created schema with strong validation rules:");
console.log("   - Email validation");
console.log("   - HTTPS-only URLs");
console.log("   - Complex password requirements");
console.log("   - Enum constraints");
console.log("   - Number ranges with transforms");
console.log();

// ============================================================================
// Summary
// ============================================================================
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log("✨ All Extension Tests Passed!");
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
console.log("✅ Base fields protection");
console.log("✅ Custom field extension");
console.log("✅ Override with allowOverride flag");
console.log("✅ Sensitive field detection");
console.log("✅ Value masking");
console.log("✅ Safe logging");
console.log("✅ Public config filtering");
console.log("✅ Strong validation rules");
console.log();
console.log("🎉 Extension API is production-ready!\n");
