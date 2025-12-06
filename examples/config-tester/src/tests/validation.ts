import { logger } from '../utils/logger.js';

export async function testValidation() {
  logger.section('Test Suite: Validation');
  
  try {
    const { config } = await import('@u9urturk-org/type-safe-config-manager');
    
    // Test: PORT is a number
    logger.test('PORT should be a number');
    if (typeof config.PORT === 'number') {
      logger.pass(`PORT is number: ${config.PORT}`);
    } else {
      logger.fail(`PORT is not a number: ${typeof config.PORT}`);
    }
    
    // Test: PORT is in valid range
    logger.test('PORT should be in range 1-65535');
    if (config.PORT >= 1 && config.PORT <= 65535) {
      logger.pass(`PORT is valid: ${config.PORT}`);
    } else {
      logger.fail(`PORT out of range: ${config.PORT}`);
    }
    
    // Test: NODE_ENV is enum
    logger.test('NODE_ENV should be valid enum');
    const validEnvs = ['development', 'production', 'test'];
    if (validEnvs.includes(config.NODE_ENV)) {
      logger.pass(`NODE_ENV is valid: ${config.NODE_ENV}`);
    } else {
      logger.fail(`NODE_ENV is invalid: ${config.NODE_ENV}`);
    }
    
    // Test: API_KEY length
    logger.test('API_KEY should be >= 32 characters');
    if (config.API_KEY.length >= 32) {
      logger.pass(`API_KEY length: ${config.API_KEY.length}`);
    } else {
      logger.fail(`API_KEY too short: ${config.API_KEY.length}`);
    }
    
  } catch (error) {
    logger.fail('Validation tests failed');
    throw error;
  }
}
