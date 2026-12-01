import { ApiProperty } from '@nestjs/swagger';

export class AppErrorDTO {
  @ApiProperty({ example: 400, description: 'Código de status HTTP' })
  statusCode: number;

  @ApiProperty({
    example: 'Bad Request',
    description: 'Tipo do erro',
  })
  error: string;

  @ApiProperty({
    example: 'Mensagem descrevendo o erro',
    description: 'Detalhes do erro',
    oneOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }],
  })
  message: string | string[];

  @ApiProperty({
    example: '2026-01-10T17:04:00.000Z',
    description: 'Data ISO 8601',
  })
  timestamp: string;

  @ApiProperty({ example: '/caminho/da/rota', description: 'URI solicitada' })
  path: string;
}
