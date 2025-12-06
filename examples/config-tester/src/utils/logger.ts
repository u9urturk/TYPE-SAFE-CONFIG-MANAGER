/**
 * Simple colored logger for test output
 */

const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[36m',
  gray: '\x1b[90m',
  bold: '\x1b[1m',
} as const;

export const logger = {
  header(message: string) {
    console.log(`\n${colors.bold}${colors.blue}${'='.repeat(60)}${colors.reset}`);
    console.log(`${colors.bold}${colors.blue}${message}${colors.reset}`);
    console.log(`${colors.bold}${colors.blue}${'='.repeat(60)}${colors.reset}\n`);
  },
  
  section(message: string) {
    console.log(`\n${colors.bold}${colors.yellow}${message}${colors.reset}`);
    console.log(`${colors.gray}${'-'.repeat(60)}${colors.reset}`);
  },
  
  test(message: string) {
    console.log(`\n${colors.blue}▶${colors.reset} ${message}`);
  },
  
  pass(message: string) {
    console.log(`  ${colors.green}✓${colors.reset} ${message}`);
  },
  
  fail(message: string) {
    console.log(`  ${colors.red}✗${colors.reset} ${message}`);
  },
  
  info(message: string) {
    console.log(`  ${colors.gray}ℹ${colors.reset} ${message}`);
  },
  
  success(message: string) {
    console.log(`${colors.green}✓ ${message}${colors.reset}`);
  },
  
  error(message: string) {
    console.log(`${colors.red}✗ ${message}${colors.reset}`);
  },
};
