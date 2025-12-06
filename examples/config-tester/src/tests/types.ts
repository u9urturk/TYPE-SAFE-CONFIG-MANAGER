import { logger } from '../utils/logger.js';
import type { Config } from '@u9urturk-org/type-safe-config-manager';

export async function testTypes() {
  logger.section('Test Suite: TypeScript Types');
  
  try {
    const { config } = await import('@u9urturk-org/type-safe-config-manager');
    
    // Test: Type inference
    logger.test('Config type should be inferred correctly');
    
    // This should compile (TypeScript check)
    const testConfig: Config = config;
    logger.pass('Config matches Config type');
    
    // Test specific property types
    logger.test('Property types are correct');
    
    const portType = typeof config.PORT;
    const envType = typeof config.NODE_ENV;
    const logType = typeof config.LOG_LEVEL;
    const keyType = typeof config.API_KEY;
    
    logger.info(`PORT type: ${portType}`);
    logger.info(`NODE_ENV type: ${envType}`);
    logger.info(`LOG_LEVEL type: ${logType}`);
    logger.info(`API_KEY type: ${keyType}`);
    
    if (portType === 'number' && 
        envType === 'string' && 
        logType === 'string' && 
        keyType === 'string') {
      logger.pass('All property types are correct');
    } else {
      logger.fail('Property type mismatch');
    }
    
  } catch (error) {
    logger.fail('Type tests failed');
    throw error;
  }
}
