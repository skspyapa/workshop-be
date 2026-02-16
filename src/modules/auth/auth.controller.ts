import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthResponse, AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { CurrentUser } from './decorators/current-user.decorator';
import { Public } from './decorators/public.decorator';
import type { UserDocument } from '../../schemas/user.schema';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { ApiBearerAuth } from '@nestjs/swagger';
import { Roles } from './decorators/roles.decorator';
import { UserRole } from '../../schemas/user.schema';
import { RolesGuard } from './guards/roles.guard';

@Controller('auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('access-token') // This is only for Swagger UI.
export class AuthController {
  constructor(private authService: AuthService) {}

  /**
   * Register new user
   * POST /register
   */
  @Public()
  @Post('register')
  async register(@Body() registerDto: RegisterDto): Promise<AuthResponse> {
    return this.authService.register(registerDto);
  }

  /**
   * Login user
   * POST /login
   */
  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() loginDto: LoginDto): Promise<AuthResponse> {
    return this.authService.login(loginDto);
  }

  /**
   * See the current user profile details
   * GET /profile
   */
  @Get('profile')
  @Roles(UserRole.USER, UserRole.ADMIN, UserRole.MODERATOR)
  async getProfile(@CurrentUser() user: UserDocument) {
    return this.authService.getProfile(user._id.toString());
  }

  /**
   * Refresh the token
   * POST /refresh
   */
  @Post('refresh')
  @Roles(UserRole.USER, UserRole.ADMIN, UserRole.MODERATOR)
  async refresh(@CurrentUser() user: UserDocument): Promise<AuthResponse> {
    return this.authService.refreshToken(user);
  }

  /**
   * Get current user
   * GET /me
   */
  @Get('me')
  @Roles(UserRole.USER, UserRole.ADMIN, UserRole.MODERATOR)
  getCurrentUser(@CurrentUser() user: UserDocument) {
    return {
      id: user._id.toString(),
      email: user.email,
      username: user.username,
      role: user.role,
    };
  }
}
