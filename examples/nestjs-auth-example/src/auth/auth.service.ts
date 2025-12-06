/**
 * Authentication Service
 * 
 * Demonstrates:
 * - Type-safe config access (config.JWT_SECRET, config.BCRYPT_ROUNDS, etc.)
 * - Bcrypt password hashing with configurable rounds
 * - JWT token generation with configurable expiry
 * - In-memory user storage (for demo purposes)
 */

import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import { config } from '../config/env.config';

/**
 * User interface
 */
export interface User {
  id: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
}

/**
 * JWT Payload
 */
interface JwtPayload {
  sub: string;
  email: string;
}

@Injectable()
export class AuthService {
  // In-memory user storage (replace with real database in production)
  private users: Map<string, User> = new Map();

  /**
   * Register a new user
   */
  async register(email: string, password: string): Promise<{ accessToken: string; user: Omit<User, 'passwordHash'> }> {
    // Check if user already exists
    if (this.findUserByEmail(email)) {
      throw new UnauthorizedException('User already exists');
    }

    // Validate password length (using config)
    if (password.length < config.PASSWORD_MIN_LENGTH) {
      throw new UnauthorizedException(
        `Password must be at least ${config.PASSWORD_MIN_LENGTH} characters long`
      );
    }

    // Hash password with configured bcrypt rounds
    // ✅ Type-safe: config.BCRYPT_ROUNDS is number (validated and transformed)
    const passwordHash = await bcrypt.hash(password, config.BCRYPT_ROUNDS);

    // Create user
    const user: User = {
      id: this.generateId(),
      email,
      passwordHash,
      createdAt: new Date(),
    };

    // Store user
    this.users.set(user.id, user);

    // Generate access token
    const accessToken = this.generateAccessToken(user);

    // Return user without password hash
    const { passwordHash: _, ...userWithoutPassword } = user;

    return {
      accessToken,
      user: userWithoutPassword,
    };
  }

  /**
   * Login user
   */
  async login(email: string, password: string): Promise<{ accessToken: string; user: Omit<User, 'passwordHash'> }> {
    // Find user
    const user = this.findUserByEmail(email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Generate access token
    const accessToken = this.generateAccessToken(user);

    // Return user without password hash
    const { passwordHash: _, ...userWithoutPassword } = user;

    return {
      accessToken,
      user: userWithoutPassword,
    };
  }

  /**
   * Validate JWT token and return user
   */
  async validateToken(token: string): Promise<Omit<User, 'passwordHash'>> {
    try {
      // ✅ Type-safe: config.JWT_SECRET is string (validated)
      const payload = jwt.verify(token, config.JWT_SECRET) as JwtPayload;

      // Find user
      const user = this.users.get(payload.sub);
      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      // Return user without password hash
      const { passwordHash: _, ...userWithoutPassword } = user;
      return userWithoutPassword;
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }

  /**
   * Get user profile by ID
   */
  async getUserProfile(userId: string): Promise<Omit<User, 'passwordHash'>> {
    const user = this.users.get(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const { passwordHash: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  // ========================================
  // Private Helper Methods
  // ========================================

  /**
   * Generate JWT access token
   */
  private generateAccessToken(user: User): string {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
    };

    // ✅ Type-safe config access
    // JWT_SECRET: validated string (min 32 chars)
    // JWT_EXPIRY: validated string (format: 30s, 15m, 24h, 7d)
    const token = jwt.sign(payload, config.JWT_SECRET, {
      expiresIn: config.JWT_EXPIRY,
    } as jwt.SignOptions);
    
    return token;
  }

  /**
   * Find user by email
   */
  private findUserByEmail(email: string): User | undefined {
    return Array.from(this.users.values()).find((u) => u.email === email);
  }

  /**
   * Generate unique user ID
   */
  private generateId(): string {
    return `user_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  }

  /**
   * Get all users (for demo purposes)
   */
  getAllUsers(): Array<Omit<User, 'passwordHash'>> {
    return Array.from(this.users.values()).map(({ passwordHash: _, ...user }) => user);
  }
}
