# 🛡️ Type-Safe Config Manager

> Enterprise-grade, type-safe configuration management for Node.js applications with runtime validation and extensible schemas

[![npm version](https://badge.fury.io/js/%40u9urturk-org%2Ftype-safe-config-manager.svg)](https://www.npmjs.com/package/@u9urturk-org/type-safe-config-manager)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue.svg)](https://www.typescriptlang.org/)

## 🎯 Why Type-Safe Config Manager?

Managing configuration across different environments is challenging. This library solves:
- ❌ Runtime errors from missing or invalid environment variables
- ❌ Type mismatches between development and production
- ❌ Accidentally logging sensitive credentials
- ❌ Scattered validation logic across your codebase
- ❌ Difficulty extending config for different microservices

**→ One schema, full type safety, runtime validation, zero configuration.**

## ✨ Features

- ✅ **Type-Safe**: Full TypeScript support with auto-inferred types from Zod schemas
- ✅ **Runtime Validation**: Zod-powered schema validation catches errors at startup
- ✅ **Single Source of Truth**: Schema generates both runtime validation and TypeScript types
- ✅ **Extensible**: Easily extend base schema with custom fields for your specific needs
- ✅ **Secure by Default**: Built-in sensitive field detection and safe logging utilities
- ✅ **Fail-Fast**: Validates configuration at application startup, not at runtime
- ✅ **Developer-Friendly**: Detailed error messages with colored output for easy debugging
- ✅ **Production-Ready**: Immutable config object with strict validation
- ✅ **Zero Config**: Works out of the box with sensible defaults
- ✅ **Framework Agnostic**: Works with Express, NestJS, Fastify, or any Node.js framework

## 📦 Installation

```bash
# npm
npm install @u9urturk-org/type-safe-config-manager

# pnpm
pnpm add @u9urturk-org/type-safe-config-manager

# yarn
yarn add @u9urturk-org/type-safe-config-manager
```

## 🚀 Quick Start

### 1. Create Environment File

**Option A: Use CLI Tool (Recommended)**

```bash
# Automatically create .env from template
npx config-manager-init

# Output:
# ✅ Created .env file from template
# 💡 Generated API key suggestion: [secure-key]
```

**Option B: Manual Setup**

```bash
# Copy the example template
cp node_modules/@u9urturk-org/type-safe-config-manager/.env.example .env

# Or create manually
cat > .env << EOF
PORT=3000
NODE_ENV=development
LOG_LEVEL=info
API_KEY=your-secret-api-key-minimum-32-characters-long
EOF
```

### 2. Import and Use

```typescript
import { config, isProduction, getPort } from '@u9urturk-org/type-safe-config-manager';

// Direct access to validated config
console.log(config.PORT);        // 3000 (number, validated)
console.log(config.NODE_ENV);    // 'development' (enum)
console.log(config.LOG_LEVEL);   // 'info' (enum)
console.log(config.API_KEY);     // 'your-secret-key...' (min 32 chars)

// Helper functions
if (isProduction()) {
  // Production-specific logic
}

const port = getPort();
app.listen(port);
```

### 3. Start Your Application

```bash
node --env-file=.env your-app.js
```

✅ **That's it!** Your configuration is now validated and type-safe.

## 📚 API Reference

### Config Object

```typescript
import { config } from '@u9urturk-org/type-safe-config-manager';

config.PORT       // number (1-65535)
config.NODE_ENV   // 'development' | 'production' | 'test'
config.LOG_LEVEL  // 'debug' | 'info' | 'warn' | 'error'
config.API_KEY    // string (min 32 chars)
```

**Note:** Config object is **immutable** (read-only) and validated at startup.

### Helper Functions

#### Environment Checkers

```typescript
import { isProduction, isDevelopment, isTest } from '@u9urturk-org/type-safe-config-manager';

isProduction()   // boolean
isDevelopment()  // boolean
isTest()         // boolean
```

#### Getters

```typescript
import { getPort, getLogLevel, getApiKey } from '@u9urturk-org/type-safe-config-manager';

getPort()      // number
getLogLevel()  // 'debug' | 'info' | 'warn' | 'error'
getApiKey()    // string
```

### TypeScript Types

```typescript
import type { Config } from '@u9urturk-org/type-safe-config-manager';

// Use in your application
function initDatabase(config: Config) {
  // TypeScript knows the exact shape
}
```

## 🛠️ CLI Tools

### Initialize Environment File

Automatically create a `.env` file from the template with a secure API key suggestion:

```bash
npx config-manager-init
```

**Features:**
- ✅ Creates `.env` from `.env.example` template
- ✅ Generates secure API key (64 characters)
- ✅ Checks for existing `.env` to prevent overwrite
- ✅ Helpful next-steps guidance

**Output Example:**
```
🚀 Type-Safe Config Manager - Environment Setup

✅ Created .env file from template

📝 Next Steps:

1. Edit .env file and configure your environment variables
   Required: API_KEY (minimum 32 characters)

2. Generate a secure API key:
   openssl rand -hex 32

💡 Generated API key suggestion:
   82df031051764f8935c9f0e197d890978e39005d3d0cbfdc678c51c8488c2eae

   Copy this to your .env file!

✨ Setup complete! Happy coding!
```

## 🎯 Use Cases

### 🚀 Real-World Example: NestJS Authentication API

Check out our **[complete NestJS authentication example](./examples/nestjs-auth-example)** featuring:
- ✅ JWT-based authentication with refresh tokens
- ✅ Password hashing with bcrypt
- ✅ Database and Redis configuration
- ✅ Rate limiting settings
- ✅ 12 custom extended config fields
- ✅ Production-ready architecture
- ✅ Full API documentation with curl examples

**Extended config schema:**
```typescript
const authConfig = extendConfig({
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRY: z.string().default('24h'),
  REFRESH_TOKEN_SECRET: z.string().min(32),
  REFRESH_TOKEN_EXPIRY: z.string().default('7d'),
  DATABASE_URL: z.string().url(),
  DATABASE_POOL_SIZE: z.string().transform(Number).default('10'),
  REDIS_URL: z.string().url(),
  REDIS_TTL_SECONDS: z.string().transform(Number).default('3600'),
  BCRYPT_ROUNDS: z.string().transform(Number).default('10'),
  PASSWORD_MIN_LENGTH: z.string().transform(Number).default('8'),
  RATE_LIMIT_MAX_REQUESTS: z.string().transform(Number).default('100'),
  RATE_LIMIT_WINDOW_MS: z.string().transform(Number).default('900000'),
});
```

👉 **[View Full Example →](./examples/nestjs-auth-example/README.md)**

---

### Express.js Server

```typescript
import express from 'express';
import { config, getPort, isProduction } from '@u9urturk-org/type-safe-config-manager';

const app = express();

// Type-safe configuration
app.listen(getPort(), () => {
  console.log(`Server running on port ${config.PORT}`);
  console.log(`Environment: ${config.NODE_ENV}`);
  
  if (isProduction()) {
    console.log('Production mode enabled');
  }
});
```

### Logger Setup

```typescript
import winston from 'winston';
import { getLogLevel } from '@u9urturk-org/type-safe-config-manager';

const logger = winston.createLogger({
  level: getLogLevel(), // Type-safe: 'debug' | 'info' | 'warn' | 'error'
  format: winston.format.json(),
});
```

### API Client Configuration

```typescript
import axios from 'axios';
import { getApiKey } from '@u9urturk-org/type-safe-config-manager';

const apiClient = axios.create({
  headers: {
    'X-API-Key': getApiKey(), // Validated: minimum 32 chars
  },
});
```

##  Extending Configuration

Different projects have different configuration needs. The config manager provides a secure way to extend the base schema with custom fields.

### Basic Extension

```typescript
import { z } from 'zod';
import { extendConfig, loadConfig } from '@u9urturk-org/type-safe-config-manager';

// Define custom fields for your project
const customSchema = extendConfig({
  DATABASE_URL: z.string().url(),
  REDIS_HOST: z.string().default('localhost'),
  MAX_CONNECTIONS: z.string().transform(Number).pipe(z.number().positive()),
});

// Load config with extended schema
const config = loadConfig(customSchema);

// Full type safety for both base and custom fields
console.log(config.PORT);          // Base field (number)
console.log(config.API_KEY);       // Base field (string)
console.log(config.DATABASE_URL);  // Custom field (string)
console.log(config.MAX_CONNECTIONS); // Custom field (number)
```

### E-Commerce Example

```typescript
const ecommerceSchema = extendConfig({
  // Database
  DATABASE_URL: z.string().url(),
  DATABASE_POOL_SIZE: z.string().transform(Number).default("10"),
  
  // Payment
  STRIPE_SECRET_KEY: z.string().min(32),
  STRIPE_WEBHOOK_SECRET: z.string().min(32),
  PAYMENT_TIMEOUT_MS: z.string().transform(Number).default("30000"),
  
  // Cache
  REDIS_URL: z.string().url(),
  CACHE_TTL_SECONDS: z.string().transform(Number).default("3600"),
  
  // Email
  SMTP_HOST: z.string(),
  SMTP_PORT: z.string().transform(Number).default("587"),
  SMTP_USER: z.string().email(),
  SMTP_PASSWORD: z.string().min(8),
});

const config = loadConfig(ecommerceSchema);
export type Config = typeof config;
```

### Microservice Example

```typescript
// auth-service/config.ts
const authServiceSchema = extendConfig({
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRY: z.string().default('24h'),
  REFRESH_TOKEN_SECRET: z.string().min(32),
  PASSWORD_MIN_LENGTH: z.string().transform(Number).default("12"),
  OAUTH_GOOGLE_CLIENT_ID: z.string(),
  OAUTH_GOOGLE_CLIENT_SECRET: z.string(),
});

// payment-service/config.ts
const paymentServiceSchema = extendConfig({
  STRIPE_SECRET_KEY: z.string().min(32),
  STRIPE_WEBHOOK_SECRET: z.string().min(32),
  PAYPAL_CLIENT_ID: z.string(),
  PAYPAL_SECRET: z.string(),
  PAYMENT_RETRY_ATTEMPTS: z.string().transform(Number).default("3"),
});
```

### Base Field Protection

By default, you cannot override base fields for safety:

```typescript
// ❌ This will throw an error
const schema = extendConfig({
  PORT: z.string(), // Error: Cannot override base field 'PORT'
});

// ✅ If you really need to override:
const schema = extendConfig(
  {
    PORT: z.string().transform(Number).pipe(z.number().min(8000)), // Stricter validation
  },
  { allowOverride: true }
);
```

### Strong Validation Examples

```typescript
const schema = extendConfig({
  // Email validation
  ADMIN_EMAIL: z.string().email(),
  
  // URL with protocol requirement
  WEBHOOK_URL: z.string().url().refine(
    (url) => url.startsWith('https://'),
    { message: 'Webhook URL must use HTTPS' }
  ),
  
  // Complex password requirements
  ADMIN_PASSWORD: z.string()
    .min(12)
    .regex(/[A-Z]/, 'Must contain uppercase')
    .regex(/[a-z]/, 'Must contain lowercase')
    .regex(/[0-9]/, 'Must contain number')
    .regex(/[^A-Za-z0-9]/, 'Must contain special character'),
  
  // Enum validation
  CACHE_STRATEGY: z.enum(['redis', 'memory', 'none']),
  
  // Number with range
  TIMEOUT_MS: z.string()
    .transform(Number)
    .pipe(z.number().min(100).max(30000)),
  
  // Custom validation
  S3_BUCKET: z.string().refine(
    (bucket) => /^[a-z0-9][a-z0-9-]*[a-z0-9]$/.test(bucket),
    { message: 'Invalid S3 bucket name format' }
  ),
});
```

## 🔐 Security Best Practices

### Safe Logging

Never log sensitive configuration values in production:

```typescript
import { safeLogConfig, config } from '@u9urturk-org/type-safe-config-manager';

// ❌ DON'T DO THIS - Exposes secrets!
console.log('Config:', config);

// ✅ DO THIS - Automatically masks sensitive fields
console.log('Config:', safeLogConfig(config));
// Output: { PORT: 3000, NODE_ENV: 'production', API_KEY: '***REDACTED***', ... }
```

### Public Config Filtering

When exposing config to frontend or logs:

```typescript
import { getPublicConfig, config } from '@u9urturk-org/type-safe-config-manager';

// Get only non-sensitive fields
const publicConfig = getPublicConfig(config);
// { PORT: 3000, NODE_ENV: 'production', LOG_LEVEL: 'info' }
// API_KEY, DATABASE_PASSWORD, etc. are excluded

// Safe to send to frontend
res.json({ config: publicConfig });
```

### Custom Sensitive Field Detection

```typescript
import { isSensitiveField, maskValue } from '@u9urturk-org/type-safe-config-manager';

// Check if field is sensitive (detects: PASSWORD, SECRET, KEY, TOKEN)
if (isSensitiveField('STRIPE_SECRET_KEY')) {
  console.log('This field contains sensitive data');
}

// Manually mask values
const maskedValue = maskValue('super-secret-api-key-12345');
console.log(maskedValue); // 'sup***REDACTED***'
```

### Sensitive Field Patterns

The following patterns are automatically detected as sensitive:
- `*PASSWORD*`
- `*SECRET*`
- `*KEY*` (API_KEY, PRIVATE_KEY, etc.)
- `*TOKEN*`

These fields will be masked when using `safeLogConfig()` and excluded from `getPublicConfig()`.

### Environment Variable Validation

```typescript
import { assertRequiredVars } from '@u9urturk-org/type-safe-config-manager';

// Ensure variables exist before loading config
assertRequiredVars(['DATABASE_URL', 'REDIS_URL', 'STRIPE_SECRET_KEY']);

// Throws detailed error if any variable is missing
```

## ⚠️ Error Handling

### Missing Required Variables

```bash
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✗ Configuration Error
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Missing required environment variables:
  ✗ API_KEY

💡 Tip: Create a .env file with required variables
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

### Validation Errors

```bash
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✗ Configuration Validation Failed
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  ✗ PORT: Port must be between 1 and 65535
  ✗ API_KEY: API_KEY must be at least 32 characters long

Environment: development
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

## 🏗️ Architecture

```
config-manager/
├── src/
│   ├── schema.ts    # Zod schema (Single Source of Truth)
│   ├── loader.ts    # Runtime validation & error handling
│   └── index.ts     # Public API & helper functions
├── dist/            # Compiled output (auto-generated)
└── .env.example     # Environment template
```

**Design Principles:**
- **Schema-First**: Zod schema is the single source of truth
- **Type Inference**: TypeScript types auto-generated from schema
- **Fail-Fast**: Invalid config stops application startup
- **Immutability**: Config object is frozen (read-only)
- **Developer Experience**: Clear errors, helpful messages

## 📋 Requirements

- **Node.js**: >= 18.0.0
- **TypeScript**: >= 5.0.0 (for type definitions)
- **Dependencies**: `zod` (runtime validation)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

MIT © [Uğur Türk](https://github.com/u9urturk-org)

## 🔗 Links

- [NPM Package](https://www.npmjs.com/package/@u9urturk-org/type-safe-config-manager)
- [GitHub Repository](https://github.com/u9urturk-org/type-safe-config-manager)
- [Issue Tracker](https://github.com/u9urturk-org/type-safe-config-manager/issues)

---

**Made with ❤️ for type-safe Node.js applications**