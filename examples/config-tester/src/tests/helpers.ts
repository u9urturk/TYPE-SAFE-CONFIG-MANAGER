import { logger } from '../utils/logger.js';

export async function testHelpers() {
  logger.section('Test Suite: Helper Functions');
  
  try {
    const {
      config,
      isProduction,
      isDevelopment,
      isTest,
      getPort,
      getLogLevel,
      getApiKey
    } = await import('@u9urturk-org/type-safe-config-manager');
    
    // Test environment checkers
    logger.test('Environment checker functions');
    logger.info(`isProduction(): ${isProduction()}`);
    logger.info(`isDevelopment(): ${isDevelopment()}`);
    logger.info(`isTest(): ${isTest()}`);
    
    const envChecks = [isProduction(), isDevelopment(), isTest()];
    const trueCount = envChecks.filter(Boolean).length;
    
    if (trueCount === 1) {
      logger.pass('Exactly one environment is active');
    } else {
      logger.fail(`Multiple environments active: ${trueCount}`);
    }
    
    // Test getters
    logger.test('Getter functions');
    
    if (getPort() === config.PORT) {
      logger.pass(`getPort() returns correct value: ${getPort()}`);
    } else {
      logger.fail(`getPort() mismatch`);
    }
    
    if (getLogLevel() === config.LOG_LEVEL) {
      logger.pass(`getLogLevel() returns correct value: ${getLogLevel()}`);
    } else {
      logger.fail(`getLogLevel() mismatch`);
    }
    
    if (getApiKey() === config.API_KEY) {
      logger.pass(`getApiKey() returns correct value`);
    } else {
      logger.fail(`getApiKey() mismatch`);
    }
    
  } catch (error) {
    logger.fail('Helper tests failed');
    throw error;
  }
}
