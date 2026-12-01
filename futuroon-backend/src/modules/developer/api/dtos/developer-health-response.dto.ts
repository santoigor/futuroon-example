import { ApiProperty } from '@nestjs/swagger';
import { DeveloperHealthSummaryOutput } from '../../core/application/get-developer-health.service';

export class DeveloperHealthResponseDto {
  @ApiProperty({ example: 'ok' })
  status: 'ok' | 'degraded';

  @ApiProperty({ example: 'up' })
  database: 'up' | 'down';

  @ApiProperty({ example: '2026-02-18T03:00:00.000Z' })
  timestamp: string;

  @ApiProperty({ example: 1234 })
  uptimeSeconds: number;

  @ApiProperty({ example: 'prod' })
  environment: string;

  @ApiProperty({ example: '0.0.1' })
  version: string;

  static fromResult(
    result: DeveloperHealthSummaryOutput,
  ): DeveloperHealthResponseDto {
    return {
      status: result.status,
      database: result.database,
      timestamp: result.timestamp,
      uptimeSeconds: result.uptimeSeconds,
      environment: result.environment,
      version: result.version,
    };
  }
}
