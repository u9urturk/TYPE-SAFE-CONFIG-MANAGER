# 🔐 NestJS Authentication API Example

> Production-ready authentication API demonstrating type-safe-config-manager with NestJS, JWT, and bcrypt

This example showcases how to extend the base configuration schema with authentication-specific fields while maintaining full type safety and runtime validation.

## ✨ Features

- ✅ **JWT Authentication**: Access tokens with configurable expiry
- ✅ **Refresh Tokens**: Long-lived tokens for token renewal
- ✅ **Password Hashing**: bcrypt with configurable rounds
- ✅ **Type-Safe Config**: 12 custom fields extending base schema
- ✅ **Secure by Default**: Sensitive fields automatically masked in logs
- ✅ **Production-Ready**: Database pooling, Redis caching, rate limiting configs
- ✅ **RESTful API**: Clean endpoint design with proper HTTP status codes
- ✅ **In-Memory Storage**: Simple user storage for demonstration (easily replaceable)

## 🎯 What This Example Demonstrates

### Extended Configuration Schema

```typescript
import { extendConfig } from '@u9urturk-org/type-safe-config-manager';

const config = extendConfig({
  // JWT Configuration
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRY: z.string().default('24h'),
  REFRESH_TOKEN_SECRET: z.string().min(32),
  REFRESH_TOKEN_EXPIRY: z.string().default('7d'),
  
  // Database Configuration
  DATABASE_URL: z.string().url(),
  DATABASE_POOL_SIZE: z.string().transform(Number).pipe(z.number().min(1).max(100)).default('10'),
  
  // Redis Configuration
  REDIS_URL: z.string().url(),
  REDIS_TTL_SECONDS: z.string().transform(Number).pipe(z.number().positive()).default('3600'),
  
  // Password & Security
  BCRYPT_ROUNDS: z.string().transform(Number).pipe(z.number().min(8).max(15)).default('10'),
  PASSWORD_MIN_LENGTH: z.string().transform(Number).pipe(z.number().min(6).max(128)).default('8'),
  
  // Rate Limiting
  RATE_LIMIT_MAX_REQUESTS: z.string().transform(Number).pipe(z.number().positive()).default('100'),
  RATE_LIMIT_WINDOW_MS: z.string().transform(Number).pipe(z.number().positive()).default('900000'),
});
```

### Security Features

```typescript
import { safeLogConfig, getPublicConfig } from '@u9urturk-org/type-safe-config-manager';

// Safe logging - automatically masks JWT_SECRET, API_KEY, etc.
safeLogConfig(config);
// Output: JWT_SECRET: 'eyJ***REDACTED***'

// Public config for client-side
const publicConfig = getPublicConfig(config);
// Only non-sensitive fields included
```

## 📦 Installation

```bash
# Install dependencies
pnpm install

# Or with npm
npm install

# Or with yarn
yarn install
```

## 🚀 Quick Start

### 1. Environment Setup

```bash
# Create .env file from example
cp .env.example .env

# Edit .env with your values
nano .env
```

### 2. Configure Environment Variables

```env
# Base Configuration (from type-safe-config-manager)
NODE_ENV=development
PORT=4000
LOG_LEVEL=debug
API_KEY=your-secure-api-key-minimum-32-characters-long

# JWT Configuration
JWT_SECRET=your-jwt-secret-minimum-32-characters-long-please-generate-secure
JWT_EXPIRY=24h
REFRESH_TOKEN_SECRET=your-refresh-token-secret-also-32-chars-min
REFRESH_TOKEN_EXPIRY=7d

# Database Configuration
DATABASE_URL=postgresql://user:password@localhost:5432/auth_db
DATABASE_POOL_SIZE=10

# Redis Configuration
REDIS_URL=redis://localhost:6379
REDIS_TTL_SECONDS=3600

# Password & Security
BCRYPT_ROUNDS=10
PASSWORD_MIN_LENGTH=8

# Rate Limiting
RATE_LIMIT_MAX_REQUESTS=100
RATE_LIMIT_WINDOW_MS=900000
```

### 3. Generate Secure Keys

```bash
# Generate JWT secret
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# Or use openssl
openssl rand -base64 32
```

### 4. Run the Application

```bash
# Development mode (with hot-reload)
pnpm dev

# Or build and run
pnpm build
pnpm start
```

Server will start on `http://localhost:4000` (or your configured PORT)

## 📚 API Documentation

### Base URL
```
http://localhost:4000
```

### Endpoints

#### 1. Health Check
Get application health status and public configuration.

```bash
# Request
curl http://localhost:4000/api/health

# Response
{
  "status": "ok",
  "timestamp": "2025-12-06T09:38:04.632Z",
  "config": {
    "NODE_ENV": "development",
    "PORT": 4000,
    "LOG_LEVEL": "debug",
    "DATABASE_URL": "postgresql://user:password@localhost:5432/auth_db",
    "DATABASE_POOL_SIZE": 10,
    "REDIS_URL": "redis://localhost:6379",
    "REDIS_TTL_SECONDS": 3600
    // Note: Sensitive fields (JWT_SECRET, API_KEY) are excluded
  }
}
```

---

#### 2. Register User
Create a new user account.

**Endpoint:** `POST /api/auth/register`

```bash
# Request
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "alice@example.com",
    "password": "securePassword123"
  }'

# Response (201 Created)
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "user_1733476684632_abc123",
      "email": "alice@example.com",
      "createdAt": "2025-12-06T09:38:04.632Z"
    }
  }
}
```

**Validation:**
- Email must be valid format
- Password must meet `PASSWORD_MIN_LENGTH` requirement (default: 8 chars)
- Email must be unique (not already registered)

**Error Response (400 Bad Request):**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    "Password must be at least 8 characters"
  ]
}
```

---

#### 3. Login
Authenticate existing user and get access token.

**Endpoint:** `POST /api/auth/login`

```bash
# Request
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "alice@example.com",
    "password": "securePassword123"
  }'

# Response (200 OK)
{
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "user_1733476684632_abc123",
      "email": "alice@example.com",
      "createdAt": "2025-12-06T09:38:04.632Z"
    }
  }
}
```

**Error Response (401 Unauthorized):**
```json
{
  "success": false,
  "message": "Invalid credentials"
}
```

---

#### 4. Get Profile (Protected)
Get current user profile using JWT token.

**Endpoint:** `GET /api/auth/profile`

**Headers Required:**
- `Authorization: Bearer <token>`

```bash
# Request
curl http://localhost:4000/api/auth/profile \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

# Response (200 OK)
{
  "success": true,
  "message": "Profile retrieved successfully",
  "data": {
    "user": {
      "id": "user_1733476684632_abc123",
      "email": "alice@example.com",
      "createdAt": "2025-12-06T09:38:04.632Z"
    }
  }
}
```

**Error Response (401 Unauthorized):**
```json
{
  "success": false,
  "message": "Invalid or expired token"
}
```

---

#### 5. List All Users
Get list of all registered users.

**Endpoint:** `GET /api/auth/users`

```bash
# Request
curl http://localhost:4000/api/auth/users

# Response (200 OK)
{
  "success": true,
  "message": "Found 2 users",
  "data": {
    "users": [
      {
        "id": "user_1733476684632_abc123",
        "email": "alice@example.com",
        "createdAt": "2025-12-06T09:38:04.632Z"
      },
      {
        "id": "user_1733476698145_xyz789",
        "email": "bob@example.com",
        "createdAt": "2025-12-06T09:38:18.145Z"
      }
    ]
  }
}
```

---

## 🧪 Testing Flow

Here's a complete testing workflow:

```bash
# 1. Check health
curl http://localhost:4000/api/health | python3 -m json.tool

# 2. Register a user
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"mypassword123"}' \
  | python3 -m json.tool

# 3. Save the token from response
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

# 4. Login
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"mypassword123"}' \
  | python3 -m json.tool

# 5. Get profile (protected endpoint)
curl http://localhost:4000/api/auth/profile \
  -H "Authorization: Bearer $TOKEN" \
  | python3 -m json.tool

# 6. List all users
curl http://localhost:4000/api/auth/users | python3 -m json.tool
```

## 🏗️ Architecture

### Project Structure

```
nestjs-auth-example/
├── src/
│   ├── config/
│   │   └── env.config.ts       # Extended configuration schema
│   ├── auth/
│   │   ├── auth.module.ts      # Auth module definition
│   │   ├── auth.service.ts     # Business logic (JWT, bcrypt)
│   │   └── auth.controller.ts  # REST API endpoints
│   ├── health.controller.ts    # Health check endpoint
│   ├── app.module.ts           # Root module
│   └── main.ts                 # Application bootstrap
├── .env                        # Environment variables (gitignored)
├── .env.example                # Environment template
├── package.json                # Dependencies
├── tsconfig.json               # TypeScript configuration
└── README.md                   # This file
```

### Key Components

#### 1. Configuration (`src/config/env.config.ts`)
- Extends base schema with 12 custom fields
- All fields validated at startup
- Type-safe access throughout the application

#### 2. Auth Service (`src/auth/auth.service.ts`)
- **Password Hashing**: Uses `bcrypt` with configurable rounds
- **JWT Generation**: Uses `jsonwebtoken` with config secrets
- **User Storage**: In-memory Map (easily replaceable with database)
- **Validation**: Email format, password strength checks

#### 3. Auth Controller (`src/auth/auth.controller.ts`)
- RESTful endpoints with proper status codes
- Input validation and error handling
- JWT token verification for protected routes
- Consistent response format

#### 4. Security Helpers
```typescript
// In main.ts
safeLogConfig(config);  // Masks sensitive fields in logs
getPublicConfig(config); // Filters sensitive fields for client

// Example output:
// ✅ JWT_SECRET: 'eyJ***REDACTED***'
// ✅ API_KEY: 'pE8***REDACTED***'
// ✅ DATABASE_URL: 'postgresql://...' (visible - not sensitive pattern)
```

## 🔒 Security Features

### 1. Automatic Sensitive Field Detection
Fields matching these patterns are automatically masked:
- `*PASSWORD*`
- `*SECRET*`
- `*KEY*` (JWT_SECRET, API_KEY, etc.)
- `*TOKEN*`

### 2. Safe Logging
```typescript
// Never logs sensitive values
console.log('Config loaded:', safeLogConfig(config));
// JWT_SECRET: 'eyJ***REDACTED***'
```

### 3. Public Config Filtering
```typescript
// Only safe fields for client-side
const publicConfig = getPublicConfig(config);
// { PORT: 4000, NODE_ENV: 'development', ... }
// Excludes: JWT_SECRET, API_KEY, REFRESH_TOKEN_SECRET
```

### 4. Password Requirements
```typescript
// Minimum length from config
if (password.length < config.PASSWORD_MIN_LENGTH) {
  throw new Error('Password too short');
}

// bcrypt with configurable rounds
const hash = await bcrypt.hash(password, config.BCRYPT_ROUNDS);
```

### 5. JWT Token Security
```typescript
// Configurable expiry
const token = jwt.sign(payload, config.JWT_SECRET, {
  expiresIn: config.JWT_EXPIRY, // '24h'
});

// Verification with same secret
jwt.verify(token, config.JWT_SECRET);
```

## 🚀 Production Considerations

### Database Integration

Replace in-memory storage with real database:

```typescript
// auth.service.ts
import { PrismaService } from '@/prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService) {}
  
  async register(email: string, password: string) {
    const hashedPassword = await bcrypt.hash(password, config.BCRYPT_ROUNDS);
    
    const user = await this.prisma.user.create({
      data: {
        email,
        passwordHash: hashedPassword,
      },
    });
    
    return this.generateToken(user);
  }
}
```

### Redis Caching

Add Redis for session management:

```typescript
import { createClient } from 'redis';

const redisClient = createClient({
  url: config.REDIS_URL,
});

// Cache user sessions
await redisClient.setEx(
  `session:${userId}`,
  config.REDIS_TTL_SECONDS,
  JSON.stringify(sessionData)
);
```

### Rate Limiting

Implement rate limiting using config:

```typescript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: config.RATE_LIMIT_WINDOW_MS,
  max: config.RATE_LIMIT_MAX_REQUESTS,
});

app.use('/api/', limiter);
```

## 📊 Type Safety Benefits

### IntelliSense Support
```typescript
// Full autocomplete for all config fields
config.JWT_SECRET       // ✅ Type: string
config.BCRYPT_ROUNDS    // ✅ Type: number
config.DATABASE_POOL_SIZE // ✅ Type: number
config.INVALID_FIELD    // ❌ TypeScript error
```

### Compile-Time Checks
```typescript
// TypeScript catches errors before runtime
const rounds: number = config.BCRYPT_ROUNDS; // ✅ OK
const rounds: string = config.BCRYPT_ROUNDS; // ❌ Type error
```

### Runtime Validation
```env
# Invalid value
BCRYPT_ROUNDS=25
```
```bash
# Startup error:
✗ Configuration Validation Failed
  ✗ BCRYPT_ROUNDS: Number must be less than or equal to 15
```

## 🎓 Learning Points

This example demonstrates:

1. **Schema Extension**: How to extend base config with custom fields
2. **Type Inference**: TypeScript types automatically generated from Zod schema
3. **Runtime Validation**: All config validated at startup, not at runtime
4. **Security by Default**: Sensitive fields automatically detected and masked
5. **Production Patterns**: Database pooling, caching, rate limiting configs
6. **NestJS Integration**: How to use config manager with dependency injection
7. **JWT Best Practices**: Separate secrets for access/refresh tokens
8. **Error Handling**: Clear validation errors with helpful messages

## 🛠️ Development

```bash
# Install dependencies
pnpm install

# Run in development mode (with hot-reload)
pnpm dev

# Build for production
pnpm build

# Type check
pnpm typecheck

# Run production build
pnpm start
```

## 📝 Notes

- **In-Memory Storage**: This example uses a Map for user storage. In production, use a real database (PostgreSQL, MongoDB, etc.)
- **No Refresh Token Flow**: Simplified example. Implement refresh token rotation in production.
- **No Email Verification**: Add email verification before allowing login in production.
- **Rate Limiting**: Config is provided but not implemented. Add middleware in production.
- **CORS**: Configure CORS for production API access.

## 🔗 Related Links

- [Main Package Documentation](../../README.md)
- [type-safe-config-manager on NPM](https://www.npmjs.com/package/@u9urturk-org/type-safe-config-manager)
- [NestJS Documentation](https://docs.nestjs.com/)
- [Zod Documentation](https://zod.dev/)

## 📄 License

MIT © [Uğur Türk](https://github.com/u9urturk-org)

---

**Built with type-safe-config-manager** 🛡️
