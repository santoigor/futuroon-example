import { ApiExtraModels, ApiProperty } from '@nestjs/swagger';

class UserDataDto {
  @ApiProperty({ example: 'uuid-1234-5678' })
  id: string;

  @ApiProperty({ example: 'João Silva' })
  name: string;

  @ApiProperty({ example: 'João da Silva', required: false })
  socialName?: string | null;

  @ApiProperty({ example: 'joao@futuroon.org' })
  email: string;

  @ApiProperty({ example: ['COORDINATOR'] })
  roles: string[];
}

@ApiExtraModels(UserDataDto)
export class LoginResponseDto {
  @ApiProperty({
    description: 'Token JWT para acesso aos endpoints protegidos',
  })
  accessToken: string;

  @ApiProperty({
    description: 'Token opaco para renovação da sessão (Rota de Refresh)',
  })
  refreshToken: string;

  @ApiProperty({ type: () => UserDataDto })
  user: UserDataDto;
}
