import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsUUID } from 'class-validator';

export class TerminateSessionParamsDto {
  @ApiProperty({
    example: '550e8400-e29b-41d4-a716-446655440000',
    description: 'ID da sessão a ser encerrada',
  })
  @IsNotEmpty({ message: 'O id da sessão é obrigatório.' })
  @IsUUID('4', { message: 'O id da sessão deve ser um UUID válido.' })
  sessionId!: string;
}
