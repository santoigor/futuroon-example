import { ApiProperty } from '@nestjs/swagger';

export class InviteUserResponseDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  userId: string;

  @ApiProperty({ example: 'usuario@email.com' })
  email: string;

  @ApiProperty({
    example: 'SenhaTemporaria123',
    description: 'Senha temporária para o primeiro acesso',
  })
  temporaryPassword: string;

  @ApiProperty({ example: 'Convite enviado com sucesso.' })
  message: string;
}
