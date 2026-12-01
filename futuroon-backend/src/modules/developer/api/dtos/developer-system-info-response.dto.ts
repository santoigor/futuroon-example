import { ApiProperty } from '@nestjs/swagger';
import { DeveloperSystemInfo } from '../../core/application/get-system-info.service';

export class DeveloperSystemInfoResponseDto {
  @ApiProperty({ example: '2026-02-18T03:00:00.000Z' })
  timestamp: string;

  @ApiProperty({ example: 1234 })
  uptimeSeconds: number;

  @ApiProperty({ example: 'prod' })
  environment: string;

  @ApiProperty({ example: '0.0.1' })
  version: string;

  @ApiProperty({ example: 'v20.17.0' })
  nodeVersion: string;

  @ApiProperty({ example: 42 })
  pid: number;

  static fromResult(
    result: DeveloperSystemInfo,
  ): DeveloperSystemInfoResponseDto {
    return {
      timestamp: result.timestamp,
      uptimeSeconds: result.uptimeSeconds,
      environment: result.environment,
      version: result.version,
      nodeVersion: result.nodeVersion,
      pid: result.pid,
    };
  }
}
