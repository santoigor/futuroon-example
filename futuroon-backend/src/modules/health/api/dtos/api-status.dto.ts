import { ApiProperty } from '@nestjs/swagger';

export class ApiLiveStatusDTO {
  @ApiProperty({
    example: 'ok',
    description: 'Status de liveness (processo está respondendo)',
  })
  status: 'ok';

  @ApiProperty({
    example: '2026-02-18T03:00:00.000Z',
    description: 'Timestamp UTC da verificação',
  })
  timestamp: string;
}

export class ApiHealthSummaryDTO {
  @ApiProperty({
    example: 'ok',
    description: 'Status resumido da API',
  })
  status: 'ok' | 'degraded';

  @ApiProperty({
    example: 'up',
    description: 'Status resumido da dependência de banco',
  })
  database: 'up' | 'down';

  @ApiProperty({
    example: '2026-02-18T03:00:00.000Z',
    description: 'Timestamp UTC da verificação',
  })
  timestamp: string;
}

export class HealthComponentStatusDTO {
  @ApiProperty({
    example: 'up',
    description: 'Status do componente monitorado',
  })
  status: 'up' | 'down';

  @ApiProperty({
    example: 12.45,
    description: 'Latência da verificação em milissegundos',
    required: false,
  })
  latencyMs?: number;

  @ApiProperty({
    example: 'Connection timeout',
    description: 'Mensagem de erro quando o componente está indisponível',
    required: false,
  })
  error?: string;
}

class HealthChecksDTO {
  @ApiProperty({
    type: HealthComponentStatusDTO,
    description: 'Saúde da aplicação',
  })
  app: HealthComponentStatusDTO;

  @ApiProperty({
    type: HealthComponentStatusDTO,
    description: 'Saúde da conexão com o banco de dados',
  })
  database: HealthComponentStatusDTO;
}

export class ApiStatusDTO {
  @ApiProperty({
    example: 'ok',
    description:
      'Status geral da API (ok quando todos os checks críticos estão up)',
  })
  status: 'ok' | 'degraded';

  @ApiProperty({
    example: '2026-02-18T03:00:00.000Z',
    description: 'Timestamp UTC da verificação',
  })
  timestamp: string;

  @ApiProperty({
    example: 1234,
    description: 'Tempo de execução da aplicação em segundos',
  })
  uptimeSeconds: number;

  @ApiProperty({
    example: 'prod',
    description: 'Ambiente de execução atual',
  })
  environment: string;

  @ApiProperty({
    example: '0.0.1',
    description: 'Versão da aplicação',
  })
  version: string;

  @ApiProperty({
    type: HealthChecksDTO,
    description: 'Resultado das verificações de saúde por componente',
  })
  checks: HealthChecksDTO;
}
