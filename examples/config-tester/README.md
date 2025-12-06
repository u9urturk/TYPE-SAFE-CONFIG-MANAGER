# Type-Safe Config Manager - CLI Tester

Interactive testing tool for `@u9urturk-org/type-safe-config-manager`.

## 🎯 Purpose

This CLI tool comprehensively tests all features of the type-safe config manager:
- ✅ Schema validation
- ✅ Type inference
- ✅ Helper functions
- ✅ Immutability
- ✅ Error handling

## 📦 Setup

```bash
cd examples/config-tester
pnpm install
```

## 🚀 Run Tests

### 1. Valid Configuration (Success Path)
```bash
# Copy valid config
cp .env.example .env

# Run tests
pnpm test
```

**Expected:** All tests pass ✅

### 2. Production Mode
```bash
# Use production config
cp .env.test .env

# Run tests
pnpm test
```

**Expected:** Tests pass with production environment ✅

### 3. Invalid Configuration (Error Path)
```bash
# Use invalid config
cp .env.invalid .env

# Run tests
pnpm test
```

**Expected:** Application fails to start with validation errors ❌

### 4. Missing Variables (Error Path)
```bash
# Remove .env file
rm .env

# Run tests
pnpm test
```

**Expected:** Application fails with missing variable errors ❌

## 🧪 Test Suites

### 1. Validation Tests
- PORT is a number
- PORT is in valid range (1-65535)
- NODE_ENV is valid enum
- API_KEY length >= 32 characters

### 2. Helper Function Tests
- `isProduction()` returns correct value
- `isDevelopment()` returns correct value
- `isTest()` returns correct value
- Only one environment is active
- `getPort()` returns config.PORT
- `getLogLevel()` returns config.LOG_LEVEL
- `getApiKey()` returns config.API_KEY

### 3. Type Tests
- Config type matches Config interface
- PORT is number type
- NODE_ENV is string type
- LOG_LEVEL is string type
- API_KEY is string type

### 4. Immutability Tests
- Config object is frozen
- Cannot modify existing properties
- Cannot add new properties

## 📊 Expected Output

```
============================================================
Type-Safe Config Manager - Test Suite
============================================================

Loading Configuration...
------------------------------------------------------------
✓ Configuration loaded successfully!
ℹ Environment: development
ℹ Port: 3000
ℹ Log Level: debug
ℹ API Key: test-api-k...

Test Suite: Validation
------------------------------------------------------------

▶ PORT should be a number
  ✓ PORT is number: 3000

▶ PORT should be in range 1-65535
  ✓ PORT is valid: 3000

▶ NODE_ENV should be valid enum
  ✓ NODE_ENV is valid: development

▶ API_KEY should be >= 32 characters
  ✓ API_KEY length: 56

Test Suite: Helper Functions
------------------------------------------------------------

▶ Environment checker functions
  ℹ isProduction(): false
  ℹ isDevelopment(): true
  ℹ isTest(): false
  ✓ Exactly one environment is active

▶ Getter functions
  ✓ getPort() returns correct value: 3000
  ✓ getLogLevel() returns correct value: debug
  ✓ getApiKey() returns correct value

Test Suite: TypeScript Types
------------------------------------------------------------

▶ Config type should be inferred correctly
  ✓ Config matches Config type

▶ Property types are correct
  ℹ PORT type: number
  ℹ NODE_ENV type: string
  ℹ LOG_LEVEL type: string
  ℹ API_KEY type: string
  ✓ All property types are correct

Test Suite: Immutability
------------------------------------------------------------

▶ Config object should be immutable (frozen)
  ✓ Config is frozen (immutable)

▶ Cannot modify config properties
  ✓ Config modification silently failed (expected)

▶ Cannot add new properties to config
  ✓ Cannot add new properties (expected)

============================================================
✅ All Tests Passed!
============================================================
```

## 🔧 Manual Testing

You can also manually test specific scenarios:

```bash
# Test with custom PORT
PORT=8080 pnpm test

# Test with production environment
NODE_ENV=production pnpm test

# Test with minimal API_KEY (should fail)
API_KEY=short pnpm test
```

## 🗑️ Cleanup

After testing is complete, this example app can be safely deleted:

```bash
cd ../..
rm -rf examples/config-tester
```

## 📚 Learn More

See main project README: `../../README.md`
