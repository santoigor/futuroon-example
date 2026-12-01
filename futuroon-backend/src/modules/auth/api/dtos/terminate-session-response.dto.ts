import { ApiProperty } from '@nestjs/swagger';

export class TerminateSessionResponseDto {
  @ApiProperty({ example: 'Sessao encerrada com sucesso.' })
  message: string;
}
