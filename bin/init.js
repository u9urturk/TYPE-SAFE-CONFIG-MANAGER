#!/usr/bin/env node

/**
 * Type-Safe Config Manager - Init CLI
 * Automatically creates .env file from template
 */

import { copyFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// ANSI colors
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[36m',
  red: '\x1b[31m',
  bold: '\x1b[1m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function main() {
  log('\n🚀 Type-Safe Config Manager - Environment Setup\n', 'bold');

  // Paths
  const templatePath = join(__dirname, '../.env.example');
  const targetPath = join(process.cwd(), '.env');

  // Check if .env already exists
  if (existsSync(targetPath)) {
    log('⚠️  .env file already exists in current directory', 'yellow');
    log('\nOptions:', 'blue');
    log('  1. Delete existing .env and run this command again');
    log('  2. Manually merge changes from .env.example');
    log(`\nTemplate location: ${templatePath}`, 'blue');
    process.exit(0);
  }

  // Check if template exists
  if (!existsSync(templatePath)) {
    log('❌ Error: .env.example template not found', 'red');
    log(`Expected location: ${templatePath}`, 'red');
    process.exit(1);
  }

  try {
    // Copy template to .env
    copyFileSync(templatePath, targetPath);
    log('✅ Created .env file from template', 'green');

    // Show next steps
    log('\n📝 Next Steps:\n', 'bold');
    log('1. Edit .env file and configure your environment variables', 'blue');
    log('   Required: API_KEY (minimum 32 characters)\n');

    log('2. Generate a secure API key:', 'blue');
    log('   openssl rand -hex 32\n', 'yellow');

    log('3. Or use a custom key (min 32 chars):', 'blue');
    log('   API_KEY=your-secret-api-key-here-minimum-32-chars\n', 'yellow');

    log('4. Start your application:', 'blue');
    log('   npm start\n', 'yellow');

    // Try to generate API key suggestion
    try {
      const apiKey = execSync('openssl rand -hex 32', { encoding: 'utf-8' }).trim();
      log('💡 Generated API key suggestion:', 'green');
      log(`   ${apiKey}\n`, 'yellow');
      log('   Copy this to your .env file!', 'blue');
    } catch (error) {
      // openssl not available, skip
    }

    log('\n✨ Setup complete! Happy coding!\n', 'green');
    process.exit(0);

  } catch (error) {
    log('❌ Error creating .env file:', 'red');
    log(error.message, 'red');
    process.exit(1);
  }
}

main();
