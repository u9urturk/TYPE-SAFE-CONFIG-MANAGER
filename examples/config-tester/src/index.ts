/**
 * Type-Safe Config Manager - Interactive Tester
 * Tests all features of the config manager
 */

// Load environment variables from .env file
import 'dotenv/config';

import { testHelpers } from './tests/helpers.js';
import { testImmutability } from './tests/immutability.js';
import { testTypes } from './tests/types.js';
import { testValidation } from './tests/validation.js';
import { logger } from './utils/logger.js';

async function main() {
  logger.header('Type-Safe Config Manager - Test Suite');
  
  try {
    // Load config (this will validate)
    logger.section('Loading Configuration...');
    const { config } = await import('@u9urturk-org/type-safe-config-manager');
    
    logger.success('Configuration loaded successfully!');
    logger.info(`Environment: ${config.NODE_ENV}`);
    logger.info(`Port: ${config.PORT}`);
    logger.info(`Log Level: ${config.LOG_LEVEL}`);
    logger.info(`API Key: ${config.API_KEY.substring(0, 10)}...`);
    
    // Run test suites
    await testValidation();
    await testHelpers();
    await testTypes();
    await testImmutability();
    
    logger.header('✅ All Tests Passed!');
    process.exit(0);
    
  } catch (error) {
    logger.error('Configuration Loading Failed');
    if (error instanceof Error) {
      logger.error(error.message);
    }
    process.exit(1);
  }
}

main();
