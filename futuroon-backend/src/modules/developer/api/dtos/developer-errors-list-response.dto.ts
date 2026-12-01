import { ApiProperty } from '@nestjs/swagger';
import { DeveloperErrorResponseDto } from './developer-error-response.dto';
import { DeveloperListResult } from '@/shared/infra/observability/developer-observability.service';

export class DeveloperErrorsListResponseDto {
  @ApiProperty({ type: [DeveloperErrorResponseDto] })
  items: DeveloperErrorResponseDto[];

  @ApiProperty({ example: 42 })
  total: number;

  @ApiProperty({ example: 50 })
  limit: number;

  @ApiProperty({ example: 0 })
  offset: number;

  static fromResult(
    result: DeveloperListResult<{
      timestamp: string;
      path: string;
      method: string;
      statusCode: number;
      error: string;
      message: string;
    }>,
  ): DeveloperErrorsListResponseDto {
    return {
      items: result.items.map((event) =>
        DeveloperErrorResponseDto.fromEvent(event),
      ),
      total: result.total,
      limit: result.limit,
      offset: result.offset,
    };
  }
}
