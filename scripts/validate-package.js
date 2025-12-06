#!/usr/bin/env node

/**
 * Pre-publish validation script
 * Checks if package is ready for NPM publish
 */

import { existsSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = join(__dirname, '..');

const requiredFiles = [
  'dist/index.js',
  'dist/index.d.ts',
  'dist/schema.js',
  'dist/schema.d.ts',
  'dist/loader.js',
  'dist/loader.d.ts',
  'bin/init.js',
  '.env.example',
  'README.md',
  'package.json',
  'LICENSE',
  'CHANGELOG.md'
];

console.log('🔍 Validating package for NPM publish...\n');

let valid = true;
const missing = [];

for (const file of requiredFiles) {
  const fullPath = join(rootDir, file);
  const exists = existsSync(fullPath);
  const status = exists ? '✅' : '❌';
  console.log(`${status} ${file}`);
  
  if (!exists) {
    valid = false;
    missing.push(file);
  }
}

console.log('');

if (!valid) {
  console.error('❌ Package validation failed!');
  console.error(`\nMissing ${missing.length} required file(s):`);
  missing.forEach(file => {
    console.error(`  - ${file}`);
  });
  console.error('\n💡 Tip: Run "pnpm build" to generate missing files.\n');
  process.exit(1);
}

console.log('✅ Package validation successful!');
console.log('📦 Ready for NPM publish');
console.log('\n💡 Next steps:');
console.log('  1. pnpm publish --dry-run  (Test publish)');
console.log('  2. pnpm publish --access public  (Real publish)');
console.log('');

process.exit(0);
