/**
 * NestJS Application Bootstrap
 * 
 * Demonstrates:
 * - Safe config logging with safeLogConfig()
 * - Type-safe config access
 * - Environment-based server configuration
 */

// Load environment variables FIRST
import 'dotenv/config';
import 'reflect-metadata';

import { NestFactory } from '@nestjs/core';
import { config } from './config/env.config';
import { safeLogConfig, getPublicConfig } from '@u9urturk-org/type-safe-config-manager';
import { AppModule } from './app.module';

async function bootstrap() {
  console.log('\n🚀 Starting NestJS Authentication Service...\n');

  // ========================================
  // ✅ SAFE CONFIG LOGGING
  // ========================================
  // This is the CORRECT way to log config in production
  // Sensitive fields (JWT_SECRET, DATABASE_URL, etc.) are masked
  console.log('📋 Configuration:');
  console.log(safeLogConfig(config));
  console.log();

  // ========================================
  // ❌ NEVER DO THIS - Exposes all secrets!
  // ========================================
  // console.log(config); // DON'T!

  // ========================================
  // Create NestJS Application
  // ========================================
  const app = await NestFactory.create(AppModule, {
    logger: config.NODE_ENV === 'production' 
      ? ['error', 'warn'] 
      : ['log', 'debug', 'error', 'warn', 'verbose'],
  });

  // ========================================
  // Global Prefix
  // ========================================
  app.setGlobalPrefix('api');

  // ========================================
  // CORS (for development)
  // ========================================
  if (config.NODE_ENV === 'development') {
    app.enableCors({
      origin: 'http://localhost:3001',
      credentials: true,
    });
  }

  // ========================================
  // Start Server
  // ========================================
  await app.listen(config.PORT);

  // ========================================
  // Startup Summary
  // ========================================
  console.log('\n✅ Server started successfully!\n');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📡 Server Details:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`   URL:         http://localhost:${config.PORT}/api`);
  console.log(`   Environment: ${config.NODE_ENV}`);
  console.log(`   Log Level:   ${config.LOG_LEVEL}`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🔐 Available Endpoints:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('   POST   /api/auth/register  - Register new user');
  console.log('   POST   /api/auth/login     - Login user');
  console.log('   GET    /api/auth/profile   - Get user profile (protected)');
  console.log('   GET    /api/health         - Health check (public config)');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  // ========================================
  // Public Config Demo
  // ========================================
  console.log('🔓 Public Config (safe for frontend):');
  console.log(getPublicConfig(config));
  console.log();

  // ========================================
  // Security Info
  // ========================================
  console.log('🔒 Security Settings:');
  console.log(`   Password min length: ${config.PASSWORD_MIN_LENGTH} characters`);
  console.log(`   Bcrypt rounds:       ${config.BCRYPT_ROUNDS}`);
  console.log(`   JWT expiry:          ${config.JWT_EXPIRY}`);
  console.log(`   Refresh token:       ${config.REFRESH_TOKEN_EXPIRY}`);
  console.log(`   Rate limit:          ${config.RATE_LIMIT_MAX_REQUESTS} req/${config.RATE_LIMIT_WINDOW_MS}ms`);
  console.log();
}

// ========================================
// Error Handling
// ========================================
bootstrap().catch((error) => {
  console.error('\n❌ Failed to start server:');
  console.error(error);
  process.exit(1);
});
