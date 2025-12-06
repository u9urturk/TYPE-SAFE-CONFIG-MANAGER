/**
 * Health Check Controller
 * 
 * Demonstrates safe public config exposure
 * Uses getPublicConfig() to filter out sensitive fields
 */

import { Controller, Get } from '@nestjs/common';
import { config } from './config/env.config';
import { getPublicConfig } from '@u9urturk-org/type-safe-config-manager';

@Controller('health')
export class HealthController {
  /**
   * Health check endpoint
   * Returns public configuration safe for client exposure
   */
  @Get()
  check() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      environment: config.NODE_ENV,
      
      // ✅ SAFE: Only non-sensitive fields exposed
      config: getPublicConfig(config),
      
      // ❌ NEVER DO THIS - would expose secrets:
      // config: config,
      
      // Service info
      service: {
        name: 'NestJS Auth Example',
        version: '1.0.0',
        features: [
          'JWT Authentication',
          'Bcrypt Password Hashing',
          'Type-Safe Configuration',
          'Extended Config Schema',
          'Security Best Practices',
        ],
      },
    };
  }
}
