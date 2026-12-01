import { ApiProperty } from '@nestjs/swagger';

export class RedefineVolunteerPasswordResponseDto {
  @ApiProperty({
    example: 'f3e1c42a7b918d20',
    description: 'Nova senha temporária gerada para o usuário',
  })
  temporaryPassword: string;

  @ApiProperty({
    example:
      'Senha redefinida com sucesso. Entregue as credenciais ao usuário.',
  })
  message: string;
}
