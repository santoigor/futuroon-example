import { ApiProperty } from '@nestjs/swagger';
import { BootstrapAdminOutput } from '../../core/application/bootstrap-admin.service';

export class BootstrapAdminResponseDto {
  @ApiProperty({ example: 'user-uuid-123' })
  userId: string;

  @ApiProperty({ example: 'admin@futuroon.org' })
  email: string;

  @ApiProperty({
    example: 'a1b2c3d4e5f6g7h8',
    description: 'Senha temporária gerada para primeiro acesso do admin',
  })
  temporaryPassword: string;

  @ApiProperty({ example: 'Administrador bootstrap criado com sucesso.' })
  message: string;

  static fromResult(result: BootstrapAdminOutput): BootstrapAdminResponseDto {
    return {
      userId: result.userId,
      email: result.email,
      temporaryPassword: result.temporaryPassword,
      message: result.message,
    };
  }
}
