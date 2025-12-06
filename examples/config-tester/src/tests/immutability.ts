import { logger } from '../utils/logger.js';

export async function testImmutability() {
  logger.section('Test Suite: Immutability');
  
  try {
    const { config } = await import('@u9urturk-org/type-safe-config-manager');
    
    // Test: Config is frozen
    logger.test('Config object should be immutable (frozen)');
    
    if (Object.isFrozen(config)) {
      logger.pass('Config is frozen (immutable)');
    } else {
      logger.fail('Config is NOT frozen');
    }
    
    // Test: Cannot modify properties
    logger.test('Cannot modify config properties');
    
    try {
      // @ts-expect-error - Testing runtime immutability
      config.PORT = 9999;
      
      if (config.PORT === 9999) {
        logger.fail('Config was modified! (Should be immutable)');
      } else {
        logger.pass('Config modification silently failed (expected)');
      }
    } catch (error) {
      logger.pass('Config modification threw error (strict mode)');
    }
    
    // Test: Cannot add new properties
    logger.test('Cannot add new properties to config');
    
    try {
      // @ts-expect-error - Testing runtime immutability
      config.NEW_PROP = 'test';
      
      // @ts-expect-error
      if (config.NEW_PROP) {
        logger.fail('New property was added! (Should be immutable)');
      } else {
        logger.pass('Cannot add new properties (expected)');
      }
    } catch (error) {
      logger.pass('Adding property threw error (strict mode)');
    }
    
  } catch (error) {
    logger.fail('Immutability tests failed');
    throw error;
  }
}
