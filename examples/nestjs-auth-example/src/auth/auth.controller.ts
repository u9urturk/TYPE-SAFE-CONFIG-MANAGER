/**
 * Authentication Controller
 * 
 * REST API endpoints for user authentication
 */

import {
  Controller,
  Post,
  Get,
  Body,
  Headers,
  UnauthorizedException,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AuthService } from './auth.service';

/**
 * DTOs for request validation
 */
interface RegisterDto {
  email: string;
  password: string;
}

interface LoginDto {
  email: string;
  password: string;
}

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * Register a new user
   * POST /api/auth/register
   */
  @Post('register')
  async register(@Body() dto: RegisterDto) {
    const { email, password } = dto;

    // Basic validation
    if (!email || !password) {
      throw new UnauthorizedException('Email and password are required');
    }

    if (!this.isValidEmail(email)) {
      throw new UnauthorizedException('Invalid email format');
    }

    const result = await this.authService.register(email, password);

    return {
      success: true,
      message: 'User registered successfully',
      data: result,
    };
  }

  /**
   * Login user
   * POST /api/auth/login
   */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() dto: LoginDto) {
    const { email, password } = dto;

    // Basic validation
    if (!email || !password) {
      throw new UnauthorizedException('Email and password are required');
    }

    const result = await this.authService.login(email, password);

    return {
      success: true,
      message: 'Login successful',
      data: result,
    };
  }

  /**
   * Get user profile (protected endpoint)
   * GET /api/auth/profile
   * 
   * Requires: Authorization: Bearer <token>
   */
  @Get('profile')
  async getProfile(@Headers('authorization') authorization?: string) {
    // Extract token from Authorization header
    const token = this.extractTokenFromHeader(authorization);
    if (!token) {
      throw new UnauthorizedException('No token provided');
    }

    // Validate token and get user
    const user = await this.authService.validateToken(token);

    return {
      success: true,
      message: 'Profile retrieved successfully',
      data: { user },
    };
  }

  /**
   * Get all users (demo endpoint - remove in production!)
   * GET /api/auth/users
   */
  @Get('users')
  async getAllUsers() {
    const users = this.authService.getAllUsers();

    return {
      success: true,
      message: `Found ${users.length} users`,
      data: { users },
    };
  }

  // ========================================
  // Private Helper Methods
  // ========================================

  /**
   * Extract Bearer token from Authorization header
   */
  private extractTokenFromHeader(authorization?: string): string | null {
    if (!authorization) {
      return null;
    }

    const [type, token] = authorization.split(' ');
    return type === 'Bearer' ? token : null;
  }

  /**
   * Simple email validation
   */
  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}
