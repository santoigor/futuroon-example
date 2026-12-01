import { ApiProperty } from '@nestjs/swagger';

export class RedefinePasswordResponseDto {
  @ApiProperty({
    example: 'Senha redefinida com sucesso.',
    description: 'Mensagem de sucesso da redefinição de senha',
  })
  message: string;
}
