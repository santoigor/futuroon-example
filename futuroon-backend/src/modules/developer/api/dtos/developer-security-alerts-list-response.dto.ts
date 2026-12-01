import { ApiProperty } from '@nestjs/swagger';
import { DeveloperSecurityAlertResponseDto } from './developer-security-alert-response.dto';
import { DeveloperListResult } from '@/shared/infra/observability/developer-observability.service';

export class DeveloperSecurityAlertsListResponseDto {
  @ApiProperty({ type: [DeveloperSecurityAlertResponseDto] })
  items: DeveloperSecurityAlertResponseDto[];

  @ApiProperty({ example: 18 })
  total: number;

  @ApiProperty({ example: 50 })
  limit: number;

  @ApiProperty({ example: 0 })
  offset: number;

  static fromResult(
    result: DeveloperListResult<{
      timestamp: string;
      type: 'RATE_LIMIT' | 'AUTH_FAILURE' | 'ACCESS_DENIED';
      path: string;
      method: string;
      statusCode: number;
      message: string;
    }>,
  ): DeveloperSecurityAlertsListResponseDto {
    return {
      items: result.items.map((event) =>
        DeveloperSecurityAlertResponseDto.fromEvent(event),
      ),
      total: result.total,
      limit: result.limit,
      offset: result.offset,
    };
  }
}
