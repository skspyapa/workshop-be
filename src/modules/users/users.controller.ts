import {
  Controller,
  Body,
  Get,
  Param,
  Patch,
  Delete,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../../schemas/user.schema';
import { UpdateRoleDto } from '../auth/dto/updateRole.dto';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';

@Controller('users')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
// for checking the roles that are specific to the API,
// we have to add the role guard here.
// also we have mention specific role for that API
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /**
   * Get all users (Admin only)
   * GET /api/users
   */
  @Get()
  @Roles(UserRole.ADMIN)
  async findAll() {
    const users = await this.usersService.findAll();
    return {
      message: 'Users retrieved successfully',
      count: users.length,
      data: users,
    };
  }

  /**
   * Get user statistics (Admin only)
   * GET /api/users/stats
   */
  @Get('stats')
  @Roles(UserRole.ADMIN)
  async getStats() {
    const totalUsers = await this.usersService.countUsers();
    const allUsers = await this.usersService.findAll();

    const stats = {
      total: totalUsers,
      byRole: {
        admin: allUsers.filter((u) => u.role === UserRole.ADMIN).length,
        moderator: allUsers.filter((u) => u.role === UserRole.MODERATOR).length,
        user: allUsers.filter((u) => u.role === UserRole.USER).length,
      },
      active: allUsers.filter((u) => u.isActive).length,
      inactive: allUsers.filter((u) => !u.isActive).length,
    };

    return {
      message: 'User statistics retrieved successfully',
      data: stats,
    };
  }

  /**
   * Get user by ID (Admin only)
   * GET /api/users/:id
   */
  @Get(':id')
  @Roles(UserRole.ADMIN)
  async findOne(@Param('id') id: string) {
    const user = await this.usersService.findById(id);
    return {
      message: 'User retrieved successfully',
      data: {
        id: user._id.toString(),
        email: user.email,
        username: user.username,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    };
  }

  /**
   * Update user role (Admin only)
   * PATCH /api/users/:id/role
   */
  @Patch(':id/role')
  @Roles(UserRole.ADMIN)
  async updateRole(
    @Param('id') id: string,
    @Body() updateRoleDto: UpdateRoleDto,
  ) {
    const user = await this.usersService.updateRole(id, updateRoleDto.role);
    return {
      message: 'User role updated successfully',
      data: {
        id: user._id.toString(),
        email: user.email,
        username: user.username,
        role: user.role,
      },
    };
  }

  /**
   * Deactivate user (Admin only)
   * PATCH /api/users/:id/deactivate
   */
  @Patch(':id/deactivate')
  @Roles(UserRole.ADMIN)
  async deactivate(@Param('id') id: string) {
    const user = await this.usersService.deactivate(id);
    return {
      message: 'User deactivated successfully',
      data: {
        id: user._id.toString(),
        email: user.email,
        username: user.username,
        isActive: user.isActive,
      },
    };
  }

  /**
   * Delete user permanently (Admin only)
   * DELETE /api/users/:id
   */
  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    await this.usersService.remove(id);
  }
}
