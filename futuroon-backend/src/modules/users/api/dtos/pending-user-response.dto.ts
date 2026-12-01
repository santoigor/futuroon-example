import { ApiProperty } from '@nestjs/swagger';
import { UserResponseDto } from './user-response.dto';
import { User } from '../../core/domain/user.entity';

export class PendingUserResponseDto extends UserResponseDto {
  @ApiProperty({
    description: 'Hash da senha (apenas para usuários com troca pendente)',
    example: '$2a$10$X5...',
  })
  passwordHash: string | null;

  static fromDomain(user: User): PendingUserResponseDto {
    const baseDto = UserResponseDto.fromDomain(user);

    return {
      ...baseDto,
      passwordHash: user.passwordHash,
    };
  }
}
