import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '@/modules/permissions/core/domain/enums/user-role.enum';
import { User } from '../../core/domain/user.entity';

export class UserResponseDto {
  @ApiProperty({ example: 'uuid-1234-5678' })
  id: string;

  @ApiProperty({ example: 'João Silva' })
  name: string;

  @ApiProperty({ example: 'João da Silva', required: false })
  socialName?: string | null;

  @ApiProperty({ example: 'joao@email.com' })
  email: string;

  @ApiProperty({
    enum: UserRole,
    isArray: true,
    example: [UserRole.COORDINATOR],
  })
  roles: UserRole[];

  @ApiProperty({ example: true })
  isActive: boolean;

  static fromDomain(user: User): UserResponseDto {
    return {
      id: user.id,
      name: user.name,
      socialName: user.socialName ?? null,
      email: user.email,
      roles: user.roles as UserRole[],
      isActive: user.isActive,
    };
  }
}
