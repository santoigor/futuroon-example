import { ApiProperty } from '@nestjs/swagger';
import { DeveloperSecurityAlert } from '@/shared/infra/observability/developer-observability.service';

export class DeveloperSecurityAlertResponseDto {
  @ApiProperty({ example: '2026-02-18T03:00:00.000Z' })
  timestamp: string;

  @ApiProperty({
    example: 'RATE_LIMIT',
    enum: ['RATE_LIMIT', 'AUTH_FAILURE', 'ACCESS_DENIED'],
  })
  type: 'RATE_LIMIT' | 'AUTH_FAILURE' | 'ACCESS_DENIED';

  @ApiProperty({ example: '/auth/login' })
  path: string;

  @ApiProperty({ example: 'POST' })
  method: string;

  @ApiProperty({ example: 429 })
  statusCode: number;

  @ApiProperty({ example: 'Too Many Requests' })
  message: string;

  static fromEvent(
    event: DeveloperSecurityAlert,
  ): DeveloperSecurityAlertResponseDto {
    return {
      timestamp: event.timestamp,
      type: event.type,
      path: event.path,
      method: event.method,
      statusCode: event.statusCode,
      message: event.message,
    };
  }
}
