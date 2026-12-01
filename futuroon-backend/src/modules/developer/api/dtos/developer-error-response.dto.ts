import { ApiProperty } from '@nestjs/swagger';
import { DeveloperErrorEvent } from '@/shared/infra/observability/developer-observability.service';

export class DeveloperErrorResponseDto {
  @ApiProperty({ example: '2026-02-18T03:00:00.000Z' })
  timestamp: string;

  @ApiProperty({ example: '/users/profile' })
  path: string;

  @ApiProperty({ example: 'GET' })
  method: string;

  @ApiProperty({ example: 500 })
  statusCode: number;

  @ApiProperty({ example: 'Internal Server Error' })
  error: string;

  @ApiProperty({ example: 'Falha ao processar requisição' })
  message: string;

  static fromEvent(event: DeveloperErrorEvent): DeveloperErrorResponseDto {
    return {
      timestamp: event.timestamp,
      path: event.path,
      method: event.method,
      statusCode: event.statusCode,
      error: event.error,
      message: event.message,
    };
  }
}
