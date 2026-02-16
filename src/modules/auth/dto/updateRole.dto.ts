import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '../../../schemas/user.schema';

export class UpdateRoleDto {
  @ApiProperty({
    description: 'The role to assign to the user',
    enum: UserRole,
    example: UserRole.MODERATOR,
    enumName: 'UserRole',
  })
  @IsEnum(UserRole, {
    message: 'Role must be one of: admin, user, moderator',
  })
  role: UserRole;
}
